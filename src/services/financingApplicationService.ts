import {
  createFinancingApplication,
  findFinancingApplicationWithDetails,
  updateFinancingApplication,
  findOneFinancingApplication,
} from "../repositories/FinancingApplicationsRepository";
import {
  createApplicationDocument,
  deleteApplicationDocument,
  findDocumentsByApplication,
  findOneApplicationDocument,
} from "../repositories/ApplicationDocumentsRepository";
import { createFiles, findOneFiles } from "../repositories/FilesRepository";
import { findOneLenderProduct } from "../repositories/LenderProductsRepository";
import { db } from "../models";
import crypto from "crypto";
import { s3Client, BUCKET_NAME } from "../utils/multerConfig";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

/**
 * Upload a document without an existing application (creates generic draft)
 */
export const uploadStandaloneDocument = async (
  userId: string,
  file: Express.Multer.File,
  documentTypeId: string,
  documentRequirementId?: string
) => {
  // Check if user already has a generic draft application
  let application = await findOneFinancingApplication({
    where: {
      user_id: userId,
      lender_product_id: null,
      status: "draft",
      deleted_at: null,
    },
  });

  // If no generic draft exists, create one
  if (!application) {
    application = await createFinancingApplication({
      user_id: userId,
      lender_product_id: null,
      buyer_type: null,
      financing_type: null,
      language_code: "en",
      status: "draft",
      consent_credit_pull: false,
    });
  }

  // Now upload the document to this application
  return uploadApplicationDocument(
    application.id,
    userId,
    file,
    documentTypeId,
    documentRequirementId
  );
};

/**
 * Upload a document for a financing application
 */
export const uploadApplicationDocument = async (
  applicationId: string,
  userId: string,
  file: Express.Multer.File,
  documentTypeId: string,
  documentRequirementId?: string
) => {
  // Verify the application exists and belongs to the user
  const application = await findOneFinancingApplication({
    where: {
      id: applicationId,
      user_id: userId,
      deleted_at: null,
    },
  });

  if (!application) {
    throw new Error("Application not found or you don't have permission to access it");
  }

  // Check if application is in a state that allows document upload
  if (application.status === "approved" || application.status === "rejected") {
    throw new Error(`Cannot upload documents for ${application.status} applications`);
  }

  // Calculate file hash
  const fileHash = crypto.createHash("sha256").update(file.buffer).digest("hex");

  // Generate unique file path for S3
  const fileExtension = file.originalname.split(".").pop();
  const uniqueFileName = `${Date.now()}_${crypto.randomBytes(8).toString("hex")}.${fileExtension}`;
  const s3Key = `financing_documents/${applicationId}/${uniqueFileName}`;

  // Upload to S3
  const uploadParams = {
    Bucket: BUCKET_NAME,
    Key: s3Key,
    Body: file.buffer,
    ContentType: file.mimetype,
    Metadata: {
      userId: userId,
      applicationId: applicationId,
      documentTypeId: documentTypeId,
    },
  };

  await s3Client.send(new PutObjectCommand(uploadParams));

  // Create file record
  const fileRecord = await createFiles({
    original_filename: file.originalname,
    s3_key: s3Key,
    s3_bucket: BUCKET_NAME,
    mime_type: file.mimetype,
    size_bytes: file.size,
    sha256: fileHash,
    uploaded_by_user_id: userId,
    virus_scan_status: "unknown", // Will be scanned asynchronously
  });

  // Create application document record
  const applicationDocument = await createApplicationDocument({
    application_id: applicationId,
    document_requirement_id: documentRequirementId || null,
    file_id: fileRecord.id,
    document_type_id: documentTypeId,
    status: "uploaded",
    uploaded_at: new Date(),
  });

  // Get the document with associations
  const documentWithDetails = await findOneApplicationDocument({
    where: { id: applicationDocument.id },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
        include: [
          {
            model: db.DocumentTypeTranslations,
            as: "translations",
          },
        ],
      },
    ],
  });

  return {
    id: documentWithDetails.id,
    application_id: applicationId,
    document_type_id: documentTypeId,
    file: {
      id: documentWithDetails.file.id,
      original_filename: documentWithDetails.file.original_filename,
      mime_type: documentWithDetails.file.mime_type,
      size_bytes: documentWithDetails.file.size_bytes,
      uploaded_at: documentWithDetails.uploaded_at,
    },
    status: documentWithDetails.status,
    uploaded_at: documentWithDetails.uploaded_at,
  };
};

/**
 * Remove a document from a financing application
 */
export const removeApplicationDocument = async (
  applicationId: string,
  documentId: string,
  userId: string
) => {
  // Verify the application exists and belongs to the user
  const application = await findOneFinancingApplication({
    where: {
      id: applicationId,
      user_id: userId,
      deleted_at: null,
    },
  });

  if (!application) {
    throw new Error("Application not found or you don't have permission to access it");
  }

  // Check if application is in a state that allows document removal
  if (application.status === "approved" || application.status === "rejected") {
    throw new Error(`Cannot remove documents from ${application.status} applications`);
  }

  // Find the document
  const document = await findOneApplicationDocument({
    where: {
      id: documentId,
      application_id: applicationId,
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
    ],
  });

  if (!document) {
    throw new Error("Document not found");
  }

  // Delete from S3
  try {
    const deleteParams = {
      Bucket: BUCKET_NAME,
      Key: document.file.s3_key,
    };
    await s3Client.send(new DeleteObjectCommand(deleteParams));
  } catch (error) {
    console.error("Error deleting file from S3:", error);
    // Continue with deletion even if S3 deletion fails
  }

  // Soft delete the application document
  await deleteApplicationDocument({
    where: { id: documentId },
  });

  return {
    document_id: documentId,
    message: "Document removed successfully",
  };
};

/**
 * Get all documents for a financing application
 */
export const getApplicationDocuments = async (
  applicationId: string,
  userId: string
) => {
  // Verify the application exists and belongs to the user
  const application = await findOneFinancingApplication({
    where: {
      id: applicationId,
      user_id: userId,
      deleted_at: null,
    },
  });

  if (!application) {
    throw new Error("Application not found or you don't have permission to access it");
  }

  // Get all documents for the application
  const documents = await findDocumentsByApplication(applicationId);

  return documents.map((doc: any) => ({
    id: doc.id,
    application_id: applicationId,
    document_type: {
      id: doc.documentType.id,
      code: doc.documentType.code,
      category: doc.documentType.category,
      name: doc.documentType.translations?.[0]?.name || doc.documentType.code,
    },
    file: {
      id: doc.file.id,
      original_filename: doc.file.original_filename,
      mime_type: doc.file.mime_type,
      size_bytes: doc.file.size_bytes,
    },
    status: doc.status,
    uploaded_at: doc.uploaded_at,
    verified_at: doc.verified_at,
    rejection_reason: doc.rejection_reason,
  }));
};

/**
 * Create or get existing financing application and return pre-approval details
 */
export const getOrCreateFinancingApplication = async (
  userId: string,
  lenderProductId: string,
  financingTypeId: string,
  employmentStatusId: string,
  languageCode: string = "en"
) => {
  // Validate that the lender product exists
  const lenderProduct = await findOneLenderProduct({
    where: {
      id: lenderProductId,
      is_active: true,
      deleted_at: null,
    },
    include: [
      {
        model: db.Lenders,
        as: "lender",
      },
      {
        model: db.FinancingTypes,
        as: "financing_type",
      },
    ],
  });

  if (!lenderProduct) {
    throw new Error("Lender product not found or is inactive");
  }

  // Check if there's an existing draft application for this user and product
  let application = await findOneFinancingApplication({
    where: {
      user_id: userId,
      lender_product_id: lenderProductId,
      status: "draft",
      deleted_at: null,
    },
    include: [
      {
        model: db.LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: db.Lenders,
            as: "lender",
            include: [
              {
                model: db.LendersLang,
                as: "translations",
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    where: { code: languageCode },
                    required: false,
                  },
                ],
              },
            ],
          },
          {
            model: db.FinancingTypes,
            as: "financing_type",
            include: [
              {
                model: db.FinancingTypeLang,
                as: "translations",
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    where: { code: languageCode },
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        model: db.ApplicationDocuments,
        as: "documents",
        include: [
          {
            model: db.Files,
            as: "file",
          },
          {
            model: db.DocumentTypes,
            as: "documentType",
            include: [
              {
                model: db.DocumentTypeTranslations,
                as: "translations",
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    where: { code: languageCode },
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
        required: false,
      },
    ],
  });

  // If no draft application exists, create one
  if (!application) {
    const newApplication = await createFinancingApplication({
      user_id: userId,
      lender_product_id: lenderProductId,
      buyer_type: employmentStatusId,
      financing_type: financingTypeId,
      language_code: languageCode,
      status: "draft",
      consent_credit_pull: false,
    });

    // Fetch the newly created application with all associations
    application = await findOneFinancingApplication({
      where: { id: newApplication.id },
      include: [
        {
          model: db.LenderProducts,
          as: "lenderProduct",
          include: [
            {
              model: db.Lenders,
              as: "lender",
              include: [
                {
                  model: db.LendersLang,
                  as: "translations",
                  include: [
                    {
                      model: db.Language,
                      as: "language",
                      where: { code: languageCode },
                      required: false,
                    },
                  ],
                },
              ],
            },
            {
              model: db.FinancingTypes,
              as: "financing_type",
              include: [
                {
                  model: db.FinancingTypeLang,
                  as: "translations",
                  include: [
                    {
                      model: db.Language,
                      as: "language",
                      where: { code: languageCode },
                      required: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          model: db.ApplicationDocuments,
          as: "documents",
          required: false,
        },
      ],
    });
  }

  // Get lender translation
  const lenderTranslation = application.lenderProduct.lender.translations?.find(
    (t: any) => t.language?.code === languageCode
  ) || application.lenderProduct.lender.translations?.[0];

  // Get financing type translation
  const financingTypeTranslation = application.lenderProduct.financing_type.translations?.find(
    (t: any) => t.language?.code === languageCode
  ) || application.lenderProduct.financing_type.translations?.[0];

  // Format the response with pre-approval application details
  return {
    application_id: application.id,
    status: application.status,
    lender: {
      id: application.lenderProduct.lender.id,
      name: lenderTranslation?.name || application.lenderProduct.lender.name,
      logo: application.lenderProduct.lender.logo_asset_url,
    },
    financing_type: {
      id: application.lenderProduct.financing_type.id,
      name: financingTypeTranslation?.name || application.lenderProduct.financing_type.name,
      code: application.lenderProduct.financing_type.code,
    },
    product: {
      id: application.lenderProduct.id,
      product_code: application.lenderProduct.product_code,
      rate_type: application.lenderProduct.rate_type,
      min_rate: application.lenderProduct.min_rate,
      max_rate: application.lenderProduct.max_rate,
      min_tenor_years: application.lenderProduct.min_tenor_years,
      max_tenor_years: application.lenderProduct.max_tenor_years,
    },
    documents: application.documents?.map((doc: any) => ({
      id: doc.id,
      document_type_id: doc.document_type_id,
      file_id: doc.file_id,
      status: doc.status,
      uploaded_at: doc.uploaded_at,
    })) || [],
    consent_credit_pull: application.consent_credit_pull,
    consent_at: application.consent_at,
    created_at: application.created_at,
    updated_at: application.updated_at,
  };
};

/**
 * Update consent for credit pull
 */
export const updateConsentCreditPull = async (
  applicationId: string,
  userId: string,
  consent: boolean
) => {
  // Verify the application exists and belongs to the user
  const application = await findOneFinancingApplication({
    where: {
      id: applicationId,
      user_id: userId,
      deleted_at: null,
    },
  });

  if (!application) {
    throw new Error("Application not found or you don't have permission to access it");
  }

  // Only allow updating consent for draft applications
  if (application.status !== "draft") {
    throw new Error("Can only update consent for draft applications");
  }

  // Update the consent
  await updateFinancingApplication(
    {
      consent_credit_pull: consent,
      consent_at: consent ? new Date() : null,
    },
    {
      where: { id: applicationId },
    }
  );

  return {
    application_id: applicationId,
    consent_credit_pull: consent,
    consent_at: consent ? new Date() : null,
  };
};

/**
 * Submit financing application
 */
export const submitApplication = async (
  applicationId: string,
  userId: string
) => {
  // Verify the application exists and belongs to the user
  const application = await findFinancingApplicationWithDetails(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.user_id !== userId) {
    throw new Error("You don't have permission to submit this application");
  }

  // Verify application is in draft status
  if (application.status !== "draft") {
    throw new Error(`Application cannot be submitted. Current status: ${application.status}`);
  }

  // Verify consent has been given
  if (!application.consent_credit_pull) {
    throw new Error("Credit pull consent is required to submit the application");
  }

  // Update status to submitted
  await updateFinancingApplication(
    {
      status: "submitted",
      submitted_at: new Date(),
    },
    {
      where: { id: applicationId },
    }
  );

  return {
    application_id: applicationId,
    status: "submitted",
    submitted_at: new Date(),
  };
};
