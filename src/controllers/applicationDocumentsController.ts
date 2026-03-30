import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  uploadApplicationDocument,
  removeApplicationDocument,
  getApplicationDocuments,
} from "@/services/applicationDocumentsService";

/**
 * POST /api/v1/financing/requests/:applicationId/documents
 * Upload a document for a financing application
 */
export const uploadApplicationDocumentController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { applicationId } = req.params;
    const { document_type_id, document_requirement_id } = req.body;
    const userId = "21040f12-639b-4a2e-b87b-1f7ee9fbdc3f";

    if (!userId) {
      await transaction.rollback();
      return generalResponse(res, null, "User not authenticated", "error", 401);
    }

    // Check if file was uploaded
    const file = req.file;
    if (!file) {
      await transaction.rollback();
      return generalResponse(res, null, "No file uploaded", "error", 400);
    }

    if (!document_type_id) {
      await transaction.rollback();
      return generalResponse(res, null, "document_type_id is required", "error", 400);
    }

    const result = await uploadApplicationDocument(
      userId,
      applicationId,
      document_type_id,
      file,
      document_requirement_id,
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result.data,
      result.message || "Document uploaded successfully",
      "success",
      201
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in uploadApplicationDocumentController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to upload document";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * DELETE /api/v1/financing/requests/:applicationId/documents/:documentId
 * Remove a document from a financing application
 */
export const removeApplicationDocumentController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { applicationId, documentId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      await transaction.rollback();
      return generalResponse(res, null, "User not authenticated", "error", 401);
    }

    const result = await removeApplicationDocument(
      userId,
      applicationId,
      documentId,
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      null,
      result.message || "Document removed successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in removeApplicationDocumentController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to remove document";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * GET /api/v1/financing/requests/:applicationId/documents
 * Get all documents for a financing application
 */
export const getApplicationDocumentsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { applicationId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      await transaction.rollback();
      return generalResponse(res, null, "User not authenticated", "error", 401);
    }

    const result = await getApplicationDocuments(
      userId,
      applicationId,
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result.data,
      "Documents retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getApplicationDocumentsController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to retrieve documents";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
