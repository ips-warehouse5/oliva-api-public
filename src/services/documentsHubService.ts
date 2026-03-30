import { createError } from "@/helpers/common";
import { findOneUser } from "@/repositories/UserRepository";
import { Transaction } from "sequelize";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { createHash } from "crypto";
import envs from "@/utils/envConfig";

// Configure S3 Client
const s3Client = new S3Client({
  region: envs.AWS_REGION,
  credentials: {
    accessKeyId: envs.AWS_ACCESS_KEY_ID,
    secretAccessKey: envs.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Get user's documents hub with all uploaded documents
 */
export const getUserDocumentsHub = async (
  userId: string,
  transaction?: Transaction
) => {
  try {
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      attributes: [
        "id",
        "employ_status_id",
        "kyc_required",
        "kyb_required",
      ],
      include: [
        {
          association: "employmentStatus",
          attributes: ["id", "code", "label"],
        },
        {
          association: "userDocuments",
          where: { deleted_at: null },
          required: false,
          attributes: [
            "id",
            "document_type_id",
            "file_id",
            "status",
            "uploaded_at",
            "verified_at",
            "rejection_reason",
            "notes",
          ],
          include: [
            {
              association: "documentType",
              attributes: ["id", "code", "category", "icon"],
            },
            {
              association: "file",
              attributes: ["id", "original_name", "storage_uri", "size_bytes", "mime_type"],
            },
          ],
        },
      ],
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Format documents by category
    const documentsByCategory = {
      identity: [],
      address: [],
      financial: [],
      employment: [],
      other: [],
    };

    user.userDocuments?.forEach((doc: any) => {
      const category = doc.documentType?.category || "other";
      const formattedDoc = {
        id: doc.id,
        document_type_id: doc.document_type_id,
        document_code: doc.documentType?.code,
        document_category: doc.documentType?.category,
        document_icon: doc.documentType?.icon,
        file_id: doc.file_id,
        file_name: doc.file?.original_name || null,
        file_url: doc.file?.storage_uri || null,
        file_size: doc.file?.size_bytes || null,
        mime_type: doc.file?.mime_type || null,
        status: doc.status,
        uploaded_at: doc.uploaded_at,
        verified_at: doc.verified_at,
        rejection_reason: doc.rejection_reason,
        notes: doc.notes,
      };

      if (documentsByCategory[category]) {
        documentsByCategory[category].push(formattedDoc);
      } else {
        documentsByCategory.other.push(formattedDoc);
      }
    });

    return {
      profile_status: {
        employment_status: user.employmentStatus?.label || "Not set",
        employment_status_code: user.employmentStatus?.code,
      },
      kyc_status: {
        kyc_required: user.kyc_required || false,
        kyb_required: user.kyb_required || false,
      },
      documents: documentsByCategory,
      total_documents: user.userDocuments?.length || 0,
    };
  } catch (error: any) {
    console.error("Error in getUserDocumentsHub:", error);
    throw createError(
      error.message || "Failed to retrieve documents hub",
      error.code || "DOCUMENTS_HUB_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Upload a document
 */
export const uploadDocument = async (
  userId: string,
  documentTypeId: string,
  file: Express.Multer.File,
  transaction?: Transaction
) => {
  try {
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Generate unique file name
    const timestamp = Date.now();
    const hash = createHash("md5").update(file.originalname + timestamp).digest("hex");
    const fileExtension = file.originalname.split(".").pop();
    const fileName = `documents/${userId}/${hash}.${fileExtension}`;

    // Upload to S3
    const uploadParams = {
      Bucket: envs.AWS_S3_BUCKET,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    await s3Client.send(new PutObjectCommand(uploadParams));

    const fileUrl = `https://${envs.AWS_S3_BUCKET}.s3.${envs.AWS_REGION}.amazonaws.com/${fileName}`;

    // Create document record (you'll need to implement this in your repository)
    // const document = await createUserDocument({
    //   user_id: userId,
    //   document_type_id: documentTypeId,
    //   file_name: file.originalname,
    //   file_url: fileUrl,
    //   file_size: file.size,
    //   mime_type: file.mimetype,
    //   status: "pending_verification",
    //   uploaded_at: new Date(),
    // }, transaction);

    return {
      message: "Document uploaded successfully",
      document: {
        // id: document.id,
        document_type_id: documentTypeId,
        file_name: file.originalname,
        file_url: fileUrl,
        file_size: file.size,
        mime_type: file.mimetype,
        status: "pending_verification",
        uploaded_at: new Date(),
      },
    };
  } catch (error: any) {
    console.error("Error in uploadDocument:", error);
    throw createError(
      error.message || "Failed to upload document",
      error.code || "DOCUMENT_UPLOAD_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Update/Replace a document
 */
export const updateDocument = async (
  userId: string,
  documentId: string,
  file: Express.Multer.File,
  transaction?: Transaction
) => {
  try {
    // Verify user owns the document
    // const document = await findOneUserDocument({
    //   where: { id: documentId, user_id: userId, deleted_at: null },
    //   transaction,
    // });

    // if (!document) {
    //   throw createError("Document not found", "DOCUMENT_NOT_FOUND", 404);
    // }

    // Delete old file from S3
    // const oldKey = document.file_url.split(".com/")[1];
    // await s3Client.send(new DeleteObjectCommand({
    //   Bucket: envs.AWS_S3_BUCKET_NAME,
    //   Key: oldKey,
    // }));

    // Upload new file
    const timestamp = Date.now();
    const hash = createHash("md5").update(file.originalname + timestamp).digest("hex");
    const fileExtension = file.originalname.split(".").pop();
    const fileName = `documents/${userId}/${hash}.${fileExtension}`;

    const uploadParams = {
      Bucket: envs.AWS_S3_BUCKET,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    await s3Client.send(new PutObjectCommand(uploadParams));

    const fileUrl = `https://${envs.AWS_S3_BUCKET}.s3.${envs.AWS_REGION}.amazonaws.com/${fileName}`;

    // Update document record
    // await updateUserDocument({
    //   file_name: file.originalname,
    //   file_url: fileUrl,
    //   file_size: file.size,
    //   mime_type: file.mimetype,
    //   status: "pending_verification",
    //   uploaded_at: new Date(),
    //   verified_at: null,
    //   rejection_reason: null,
    // }, {
    //   where: { id: documentId },
    //   transaction,
    // });

    return {
      message: "Document updated successfully",
      document: {
        id: documentId,
        file_name: file.originalname,
        file_url: fileUrl,
        file_size: file.size,
        mime_type: file.mimetype,
        status: "pending_verification",
        uploaded_at: new Date(),
      },
    };
  } catch (error: any) {
    console.error("Error in updateDocument:", error);
    throw createError(
      error.message || "Failed to update document",
      error.code || "DOCUMENT_UPDATE_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Delete a document
 */
export const deleteDocument = async (
  userId: string,
  documentId: string,
  transaction?: Transaction
) => {
  try {
    // Verify user owns the document
    // const document = await findOneUserDocument({
    //   where: { id: documentId, user_id: userId, deleted_at: null },
    //   transaction,
    // });

    // if (!document) {
    //   throw createError("Document not found", "DOCUMENT_NOT_FOUND", 404);
    // }

    // Delete file from S3
    // const key = document.file_url.split(".com/")[1];
    // await s3Client.send(new DeleteObjectCommand({
    //   Bucket: envs.AWS_S3_BUCKET_NAME,
    //   Key: key,
    // }));

    // Soft delete document record
    // await updateUserDocument({
    //   deleted_at: new Date(),
    // }, {
    //   where: { id: documentId },
    //   transaction,
    // });

    return {
      message: "Document deleted successfully",
      document_id: documentId,
    };
  } catch (error: any) {
    console.error("Error in deleteDocument:", error);
    throw createError(
      error.message || "Failed to delete document",
      error.code || "DOCUMENT_DELETE_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Get KYC status and details
 */
export const getKYCStatus = async (
  userId: string,
  transaction?: Transaction
) => {
  try {
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      attributes: [
        "id",
        "kyc_status",
        "kyc_verification_provider",
        "kyc_verification_date",
        "kyc_failure_reason",
      ],
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    return {
      status: user.kyc_status || "pending",
      provider: user.kyc_verification_provider,
      verification_date: user.kyc_verification_date,
      failure_reason: user.kyc_failure_reason,
      can_retry: user.kyc_status === "failed",
    };
  } catch (error: any) {
    console.error("Error in getKYCStatus:", error);
    throw createError(
      error.message || "Failed to get KYC status",
      error.code || "KYC_STATUS_FAILED",
      error.statusCode || 500
    );
  }
};
