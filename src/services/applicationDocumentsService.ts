import { createError } from "@/helpers/common";
import { Transaction } from "sequelize";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { createHash } from "crypto";
import envs from "@/utils/envConfig";
import { db } from "@/models";
import { createFiles } from "@/repositories/FilesRepository";
import { findOneFinancingApplication } from "@/repositories/FinancingApplicationsRepository";
import { findOneDocumentType } from "@/repositories/DocumentTypesRepository";
import { createApplicationDocument, findOneApplicationDocument } from "@/repositories/ApplicationDocumentsRepository";

// Configure S3 Client
const s3Client = new S3Client({
  region: envs.AWS_REGION,
  credentials: {
    accessKeyId: envs.AWS_ACCESS_KEY_ID,
    secretAccessKey: envs.AWS_SECRET_ACCESS_KEY,
  },
});

const uploadToS3 = async (
  file: Express.Multer.File,
  applicationId: string,
  documentTypeId: string
): Promise<{ storage_uri: string; sha256: string }> => {
  const timestamp = Date.now();
  const key = `application_documents/${applicationId}/${documentTypeId}/${timestamp}_${file.originalname}`;

  // Calculate SHA256 hash
  const hash = createHash("sha256");
  hash.update(file.buffer);
  const sha256 = hash.digest("hex");

  const command = new PutObjectCommand({
    Bucket: envs.AWS_S3_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: "private",
  });

  await s3Client.send(command);

  return {
    storage_uri: key,
    sha256,
  };
};

const deleteFromS3 = async (storageUri: string): Promise<void> => {
  const command = new DeleteObjectCommand({
    Bucket: envs.AWS_S3_BUCKET,
    Key: storageUri,
  });

  await s3Client.send(command);
};

export const uploadApplicationDocument = async (
  userId: string,
  applicationId: string,
  documentTypeId: string,
  file: Express.Multer.File,
  documentRequirementId?: string,
  transaction?: Transaction
) => {
  try {
    // Verify the application exists and belongs to the user
    const application = await findOneFinancingApplication({
      where: { id: applicationId, deleted_at: null },
      transaction,
    });

    if (!application) {
      throw createError(
        "Financing application not found or access denied",
        "APPLICATION_NOT_FOUND",
        404
      );
    }

    // Verify document type exists
    const documentType = await findOneDocumentType({
      where: { id: documentTypeId, deleted_at: null },
      transaction,
    });

    if (!documentType) {
      throw createError("Document type not found", "DOCUMENT_TYPE_NOT_FOUND", 404);
    }

    // Upload file to S3
    const { storage_uri, sha256 } = await uploadToS3(file, applicationId, documentTypeId);

    // Create file record
    const fileRecord = await createFiles(
      {
        storage_uri,
        original_name: file.originalname,
        mime_type: file.mimetype,
        size_bytes: file.size,
        sha256,
        uploaded_by_user_id: userId,
        virus_scan_status: "unknown",
      },
      { transaction }
    );

    // Create application document record
    const applicationDocument = await createApplicationDocument(
      {
        application_id: applicationId,
        document_requirement_id: documentRequirementId || null,
        file_id: fileRecord.id,
        document_type_id: documentTypeId,
        status: "uploaded",
        uploaded_at: new Date(),
      },
      { transaction }
    );

    // Fetch the complete document with associations
    const completeDocument = await findOneFinancingApplication({
      where: { id: applicationDocument.id },
      include: [
        {
          model: db.Files,
          as: "file",
          attributes: ["id", "storage_uri", "original_name", "mime_type", "size_bytes"],
        },
        {
          model: db.DocumentTypes,
          as: "documentType",
          attributes: ["id", "name"],
        },
      ],
      transaction,
    });

    return {
      success: true,
      message: "Document uploaded successfully",
      data: completeDocument,
    };
  } catch (error: any) {
    throw error;
  }
};

export const removeApplicationDocument = async (
  userId: string,
  applicationId: string,
  documentId: string,
  transaction?: Transaction
) => {
  try {
    // Verify the application exists and belongs to the user
    const application = await findOneFinancingApplication({
      where: { id: applicationId, user_id: userId, deleted_at: null },
      transaction,
    });

    if (!application) {
      throw createError(
        "Financing application not found or access denied",
        "APPLICATION_NOT_FOUND",
        404
      );
    }

    // Find the document
    const applicationDocument = await findOneApplicationDocument({
      where: { id: documentId, application_id: applicationId, deleted_at: null },
      include: [
        {
          model: db.Files,
          as: "file",
          attributes: ["id", "storage_uri"],
        },
      ],
      transaction,
    });

    if (!applicationDocument) {
      throw createError("Document not found", "DOCUMENT_NOT_FOUND", 404);
    }

    const fileRecord = (applicationDocument as any).file;

    // Delete from S3
    if (fileRecord && fileRecord.storage_uri) {
      await deleteFromS3(fileRecord.storage_uri);
    }

    // Soft delete the application document
    await applicationDocument.destroy({ transaction });

    // Soft delete the file record
    if (fileRecord) {
      await db.Files.destroy({
        where: { id: fileRecord.id },
        transaction,
      });
    }

    return {
      success: true,
      message: "Document removed successfully",
    };
  } catch (error: any) {
    throw error;
  }
};

export const getApplicationDocuments = async (
  userId: string,
  applicationId: string,
  transaction?: Transaction
) => {
  try {
    // Verify the application exists and belongs to the user
    const application = await db.FinancingApplications.findOne({
      where: { id: applicationId, user_id: userId, deleted_at: null },
      transaction,
    });

    if (!application) {
      throw createError(
        "Financing application not found or access denied",
        "APPLICATION_NOT_FOUND",
        404
      );
    }

    // Fetch all documents for the application
    const documents = await db.ApplicationDocuments.findAll({
      where: { application_id: applicationId, deleted_at: null },
      include: [
        {
          model: db.Files,
          as: "file",
          attributes: ["id", "storage_uri", "original_name", "mime_type", "size_bytes", "uploaded_at"],
        },
        {
          model: db.DocumentTypes,
          as: "documentType",
          attributes: ["id", "name"],
        },
      ],
      order: [["uploaded_at", "DESC"]],
      transaction,
    });

    return {
      success: true,
      data: documents,
    };
  } catch (error: any) {
    throw error;
  }
};
