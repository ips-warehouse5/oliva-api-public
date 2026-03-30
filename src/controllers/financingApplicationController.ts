import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  uploadApplicationDocument,
  uploadStandaloneDocument,
  removeApplicationDocument,
  getApplicationDocuments,
  getOrCreateFinancingApplication,
  updateConsentCreditPull,
  submitApplication,
} from "../services/financingApplicationService";

/**
 * POST /api/v1/user/documents
 * Upload a document without requiring an application (creates generic draft)
 */
export const uploadStandaloneDocumentController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { document_type_id, document_requirement_id } = req.body;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    if (!req.file) {
      return generalResponse(
        res,
        null,
        "No file uploaded",
        "error",
        400
      );
    }

    if (!document_type_id) {
      return generalResponse(
        res,
        null,
        "document_type_id is required",
        "error",
        400
      );
    }

    const result = await uploadStandaloneDocument(
      userId,
      req.file,
      document_type_id,
      document_requirement_id
    );

    return generalResponse(
      res,
      result,
      "Document uploaded successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error uploading standalone document:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to upload document",
      "error",
      500
    );
  }
};

/**
 * POST /api/v1/financing/applications/:applicationId/documents
 * Upload a document for a financing application
 */
export const uploadDocumentController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { applicationId } = req.params;
    const { document_type_id, document_requirement_id } = req.body;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    if (!req.file) {
      return generalResponse(
        res,
        null,
        "No file uploaded",
        "error",
        400
      );
    }

    if (!document_type_id) {
      return generalResponse(
        res,
        null,
        "document_type_id is required",
        "error",
        400
      );
    }

    const result = await uploadApplicationDocument(
      applicationId,
      userId,
      req.file,
      document_type_id,
      document_requirement_id
    );

    return generalResponse(
      res,
      result,
      "Document uploaded successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error uploading document:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to upload document",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 500
    );
  }
};

/**
 * DELETE /api/v1/financing/applications/:applicationId/documents/:documentId
 * Remove a document from a financing application
 */
export const removeDocumentController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { applicationId, documentId } = req.params;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await removeApplicationDocument(
      applicationId,
      documentId,
      userId
    );

    return generalResponse(
      res,
      result,
      "Document removed successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error removing document:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to remove document",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 500
    );
  }
};

/**
 * GET /api/v1/financing/applications/:applicationId/documents
 * Get all documents for a financing application
 */
export const getDocumentsController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { applicationId } = req.params;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await getApplicationDocuments(applicationId, userId);

    return generalResponse(
      res,
      result,
      "Documents retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve documents",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 500
    );
  }
};

/**
 * POST /api/v1/financing/applications/init
 * Initialize or get existing financing application (for pre-approval screen)
 */
export const initializeApplicationController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const { lender_product_id, financing_type_id, employment_status_id } = req.body;
    const languageCode = req.language?.code || "en";

    if (!lender_product_id || !financing_type_id || !employment_status_id) {
      return generalResponse(
        res,
        null,
        "lender_product_id, financing_type_id, and employment_status_id are required",
        "error",
        400
      );
    }

    const result = await getOrCreateFinancingApplication(
      userId,
      lender_product_id,
      financing_type_id,
      employment_status_id,
      languageCode
    );

    return generalResponse(
      res,
      result,
      "Application initialized successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error initializing application:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to initialize application",
      "error",
      error.message?.includes("not found") ? 404 : 500
    );
  }
};

/**
 * PATCH /api/v1/financing/applications/:applicationId/consent
 * Update consent for credit pull
 */
export const updateConsentController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { applicationId } = req.params;
    const { consent } = req.body;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    if (typeof consent !== "boolean") {
      return generalResponse(
        res,
        null,
        "consent must be a boolean value",
        "error",
        400
      );
    }

    const result = await updateConsentCreditPull(
      applicationId,
      userId,
      consent
    );

    return generalResponse(
      res,
      result,
      "Consent updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating consent:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update consent",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 500
    );
  }
};

/**
 * POST /api/v1/financing/applications/:applicationId/submit
 * Submit a financing application
 */
export const submitApplicationController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { applicationId } = req.params;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await submitApplication(applicationId, userId);

    return generalResponse(
      res,
      result,
      "Application submitted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error submitting application:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to submit application",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 :
      error.message?.includes("consent") ? 400 : 500
    );
  }
};
