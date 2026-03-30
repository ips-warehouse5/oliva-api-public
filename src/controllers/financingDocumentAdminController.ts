import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  getAllDocumentTypes,
  createDocumentType,
  updateDocumentType,
  deleteDocumentType,
  getDocumentRequirements,
  createDocumentRequirement,
  updateDocumentRequirement,
  deleteDocumentRequirement,
  bulkCreateDocumentRequirements,
  getDocumentTypeById,
} from "../services/financingDocumentAdminService";

/**
 * GET /api/v1/admin/financing/document-types
 * Get all document types with translations
 */
export const getDocumentTypesController = async (
  req: Request,
  res: Response
) => {
  try {
    const languageCode = req.language?.code || "en";
    const { category } = req.query;

    const result = await getAllDocumentTypes(languageCode, category as string);

    return generalResponse(
      res,
      result,
      "Document types retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching document types:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve document types",
      "error",
      500
    );
  }
};

/**
 * GET /api/v1/admin/financing/document-types/:id
 * Get a single document type by ID
 */
export const getDocumentTypeByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const languageCode = req.language?.code || "en";

    const result = await getDocumentTypeById(id, languageCode);

    return generalResponse(
      res,
      result,
      "Document type retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching document type:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve document type",
      "error",
      error.message?.includes("not found") ? 404 : 500
    );
  }
};

/**
 * POST /api/v1/admin/financing/document-types
 * Create a new document type
 */
export const createDocumentTypeController = async (
  req: Request,
  res: Response
) => {
  try {
    const { code, category, icon, translations } = req.body;

    const result = await createDocumentType({
      code,
      category,
      icon,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Document type created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating document type:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create document type",
      "error",
      error.message?.includes("already exists") ? 409 : 500
    );
  }
};

/**
 * PATCH /api/v1/admin/financing/document-types/:id
 * Update a document type
 */
export const updateDocumentTypeController = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { category, icon, translations } = req.body;

    const result = await updateDocumentType(id, {
      category,
      icon,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Document type updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating document type:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update document type",
      "error",
      error.message?.includes("not found") ? 404 : 500
    );
  }
};

/**
 * DELETE /api/v1/admin/financing/document-types/:id
 * Delete a document type
 */
export const deleteDocumentTypeController = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const result = await deleteDocumentType(id);

    return generalResponse(
      res,
      result,
      "Document type deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting document type:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to delete document type",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("in use") ? 409 : 500
    );
  }
};

/**
 * GET /api/v1/admin/financing/document-requirements
 * Get all document requirements with filters
 */
export const getDocumentRequirementsController = async (
  req: Request,
  res: Response
) => {
  try {
    const { financing_type, buyer_type, document_type_id, page, limit } = req.query;
    const languageCode = req.language?.code || "en";

    const result = await getDocumentRequirements({
      financing_type: financing_type as string,
      buyer_type: buyer_type as string,
      document_type_id: document_type_id as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      languageCode,
    });

    return generalResponse(
      res,
      result,
      "Document requirements retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching document requirements:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve document requirements",
      "error",
      500
    );
  }
};

/**
 * POST /api/v1/admin/financing/document-requirements
 * Create a new document requirement
 */
export const createDocumentRequirementController = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      financing_type,
      buyer_type,
      document_type_id,
      is_required,
      quantity,
      display_order,
      help_text,
    } = req.body;

    const result = await createDocumentRequirement({
      financing_type,
      buyer_type,
      document_type_id,
      is_required,
      quantity,
      display_order,
      help_text,
    });

    return generalResponse(
      res,
      result,
      "Document requirement created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating document requirement:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create document requirement",
      "error",
      error.message?.includes("already exists") ? 409 : 500
    );
  }
};

/**
 * POST /api/v1/admin/financing/document-requirements/bulk
 * Bulk create document requirements
 */
export const bulkCreateDocumentRequirementsController = async (
  req: Request,
  res: Response
) => {
  try {
    const { requirements } = req.body;

    if (!Array.isArray(requirements) || requirements.length === 0) {
      return generalResponse(
        res,
        null,
        "requirements must be a non-empty array",
        "error",
        400
      );
    }

    const result = await bulkCreateDocumentRequirements(requirements);

    return generalResponse(
      res,
      result,
      "Document requirements created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error bulk creating document requirements:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create document requirements",
      "error",
      500
    );
  }
};

/**
 * PATCH /api/v1/admin/financing/document-requirements/:id
 * Update a document requirement
 */
export const updateDocumentRequirementController = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const {
      is_required,
      quantity,
      display_order,
      help_text,
    } = req.body;

    const result = await updateDocumentRequirement(id, {
      is_required,
      quantity,
      display_order,
      help_text,
    });

    return generalResponse(
      res,
      result,
      "Document requirement updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating document requirement:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update document requirement",
      "error",
      error.message?.includes("not found") ? 404 : 500
    );
  }
};

/**
 * DELETE /api/v1/admin/financing/document-requirements/:id
 * Delete a document requirement
 */
export const deleteDocumentRequirementController = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const result = await deleteDocumentRequirement(id);

    return generalResponse(
      res,
      result,
      "Document requirement deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting document requirement:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to delete document requirement",
      "error",
      error.message?.includes("not found") ? 404 : 500
    );
  }
};
