import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createFinancingRequest,
  submitFinancingRequest,
  getFinancingRequestById,
  getUserFinancingRequests,
  updateFinancingRequestStatus,
  deleteFinancingRequest,
  getRequiredDocuments,
} from "../services/financingRequestService";

/**
 * POST /api/v1/financing/requests
 * Create a new financing application request
 */
export const createFinancingRequestController = async (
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

    const { product_id, listing_id, inputs, consent } = req.body;

    const result = await createFinancingRequest(
      {
        product_id,
        listing_id,
        inputs,
        consent,
      },
      {
        userId,
        lang: req.language?.code || "en",
      }
    );

    return generalResponse(
      res,
      result,
      "Financing application created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating financing request:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create financing application",
      "error",
      error.message?.includes("not found") ? 404 : 500
    );
  }
};

/**
 * POST /api/v1/financing/requests/:id/submit
 * Submit a financing application (change from draft to submitted)
 */
export const submitFinancingRequestController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await submitFinancingRequest(id, userId);

    return generalResponse(
      res,
      result,
      "Application submitted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error submitting financing request:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to submit application",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 400
    );
  }
};

/**
 * GET /api/v1/financing/requests/:id
 * Get a single financing application by ID
 */
export const getFinancingRequestController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await getFinancingRequestById(id, userId);

    return generalResponse(
      res,
      result,
      "Application retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching financing request:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve application",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 500
    );
  }
};

/**
 * GET /api/v1/financing/requests
 * Get all financing applications for the authenticated user
 */
export const getUserFinancingRequestsController = async (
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

    const { status, page, limit } = req.query;

    const result = await getUserFinancingRequests(userId, {
      status: status as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });

    return generalResponse(
      res,
      result,
      "Applications retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching user financing requests:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve applications",
      "error",
      500
    );
  }
};

/**
 * PATCH /api/v1/financing/requests/:id
 * Update financing application status
 */
export const updateFinancingRequestController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await updateFinancingRequestStatus(id, userId, {
      status,
      notes,
    });

    return generalResponse(
      res,
      result,
      "Application updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating financing request:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update application",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 500
    );
  }
};

/**
 * DELETE /api/v1/financing/requests/:id
 * Delete (soft delete) a financing application
 */
export const deleteFinancingRequestController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return generalResponse(
        res,
        null,
        "User not authenticated",
        "error",
        401
      );
    }

    const result = await deleteFinancingRequest(id, userId);

    return generalResponse(
      res,
      result,
      "Application deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting financing request:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to delete application",
      "error",
      error.message?.includes("not found") ? 404 :
      error.message?.includes("permission") ? 403 : 400
    );
  }
};

/**
 * GET /api/v1/financing/documents/requirements
 * Get required documents for a specific financing type and buyer type
 */
export const getRequiredDocumentsController = async (
  req: Request,
  res: Response
) => {
  try {
    const { financing_type_id, employment_status_id , lender_id} = req.query;
    console.log("lender_id", lender_id);
    
    const languageCode = req.language?.code || "en";
    if (!financing_type_id || !employment_status_id) {
      return generalResponse(
        res,
        null,
        "financing_type_id and employment_status_id are required query parameters",
        "error",
        400
      );
    }

    const result = await getRequiredDocuments(
      financing_type_id as string,
      employment_status_id as string,
      languageCode,
      lender_id ? (lender_id as string) : undefined,
    );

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