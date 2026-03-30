import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  getUserDocumentsHub,
  uploadDocument,
  updateDocument,
  deleteDocument,
  getKYCStatus,
} from "@/services/documentsHubService";

/**
 * GET /api/v1/me/documents-hub
 * Get all user documents organized by category
 */
export const getDocumentsHubController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getUserDocumentsHub(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Documents hub retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getDocumentsHubController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to retrieve documents hub";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/documents-hub/upload
 * Upload a new document
 */
export const uploadDocumentController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { document_type_id } = req.body;
    const file = req.file;

    if (!file) {
      throw new Error("No file uploaded");
    }

    if (!document_type_id) {
      throw new Error("Document type ID is required");
    }

    const result = await uploadDocument(
      userId,
      document_type_id,
      file,
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Document uploaded successfully",
      "success",
      201
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in uploadDocumentController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to upload document";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * PUT /api/v1/me/documents-hub/:documentId
 * Update/Replace an existing document
 */
export const updateDocumentController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { documentId } = req.params;
    const file = req.file;

    if (!file) {
      throw new Error("No file uploaded");
    }

    const result = await updateDocument(userId, documentId, file, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Document updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in updateDocumentController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to update document";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * DELETE /api/v1/me/documents-hub/:documentId
 * Delete a document
 */
export const deleteDocumentController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { documentId } = req.params;

    const result = await deleteDocument(userId, documentId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Document deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in deleteDocumentController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to delete document";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * GET /api/v1/me/kyc-status
 * Get KYC verification status
 */
export const getKYCStatusController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getKYCStatus(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "KYC status retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getKYCStatusController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to retrieve KYC status";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
