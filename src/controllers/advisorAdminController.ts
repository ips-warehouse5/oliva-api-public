import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  getAllAdvisorsService,
  getAdvisorByIdService,
  createAdvisorService,
  updateAdvisorService,
  deleteAdvisorService,
  assignFinancingTypeService,
  removeFinancingTypeService,
  bulkAssignFinancingTypesService,
} from "../services/advisorAdminService";

/**
 * GET /api/v1/admin/advisors
 * Get all advisors with pagination and filtering
 */
export const getAllAdvisorsController = async (req: Request, res: Response) => {
  try {
    const { page, limit, is_active, search } = req.query;

    const result = await getAllAdvisorsService({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      is_active: is_active === "true" ? true : is_active === "false" ? false : undefined,
      search: search as string,
    });
    console.log("result",result);
    
    return generalResponse(
      res,
      result,
      "Advisors retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching advisors:", error);
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to retrieve advisors",
      "error",
      500
    );
  }
};

/**
 * GET /api/v1/admin/advisors/:id
 * Get advisor by ID
 */
export const getAdvisorByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const advisor = await getAdvisorByIdService(id);

    return generalResponse(
      res,
      advisor,
      "Advisor retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching advisor:", error);
    const statusCode = error instanceof Error && error.message === "Advisor not found" ? 404 : 500;
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to retrieve advisor",
      "error",
      statusCode
    );
  }
};

/**
 * POST /api/v1/admin/advisors
 * Create new advisor
 */
export const createAdvisorController = async (req: Request, res: Response) => {
  try {
    const {
      full_name,
      typical_response_sla,
      avatar_url,
      is_active,
      translations,
      financing_type_ids,
    } = req.body;

    const advisor = await createAdvisorService({
      full_name,
      typical_response_sla,
      avatar_url,
      is_active,
      translations,
      financing_type_ids,
    });

    return generalResponse(
      res,
      advisor,
      "Advisor created successfully",
      "success",
      201
    );
  } catch (error) {
    console.error("Error creating advisor:", error);
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to create advisor",
      "error",
      500
    );
  }
};

/**
 * PUT /api/v1/admin/advisors/:id
 * Update advisor
 */
export const updateAdvisorController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      full_name,
      typical_response_sla,
      avatar_url,
      is_active,
      translations,
      financing_type_ids,
    } = req.body;

    const advisor = await updateAdvisorService(id, {
      full_name,
      typical_response_sla,
      avatar_url,
      is_active,
      translations,
      financing_type_ids,
    });

    return generalResponse(
      res,
      advisor,
      "Advisor updated successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error updating advisor:", error);
    const statusCode = error instanceof Error && error.message === "Advisor not found" ? 404 : 500;
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to update advisor",
      "error",
      statusCode
    );
  }
};

/**
 * DELETE /api/v1/admin/advisors/:id
 * Delete advisor (soft delete)
 */
export const deleteAdvisorController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await deleteAdvisorService(id);

    return generalResponse(
      res,
      result,
      "Advisor deleted successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error deleting advisor:", error);
    const statusCode = error instanceof Error && error.message === "Advisor not found" ? 404 : 500;
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to delete advisor",
      "error",
      statusCode
    );
  }
};

/**
 * POST /api/v1/admin/advisors/assign-financing-type
 * Assign financing type to advisor
 */
export const assignFinancingTypeController = async (
  req: Request,
  res: Response
) => {
  try {
    const { advisor_id, financing_type_id, is_default } = req.body;

    const assignment = await assignFinancingTypeService({
      advisor_id,
      financing_type_id,
      is_default,
    });

    return generalResponse(
      res,
      assignment,
      "Financing type assigned successfully",
      "success",
      201
    );
  } catch (error) {
    console.error("Error assigning financing type:", error);
    const statusCode =
      error instanceof Error &&
      (error.message === "Advisor not found" ||
        error.message === "Financing type not found")
        ? 404
        : error instanceof Error &&
          error.message === "Financing type already assigned to this advisor"
        ? 409
        : 500;
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to assign financing type",
      "error",
      statusCode
    );
  }
};

/**
 * DELETE /api/v1/admin/advisors/remove-financing-type
 * Remove financing type from advisor
 */
export const removeFinancingTypeController = async (
  req: Request,
  res: Response
) => {
  try {
    const { advisor_id, financing_type_id } = req.body;

    const result = await removeFinancingTypeService({
      advisor_id,
      financing_type_id,
    });

    return generalResponse(
      res,
      result,
      "Financing type removed successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error removing financing type:", error);
    const statusCode = error instanceof Error && error.message === "Assignment not found" ? 404 : 500;
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to remove financing type",
      "error",
      statusCode
    );
  }
};

/**
 * POST /api/v1/admin/advisors/bulk-assign-financing-types
 * Bulk assign financing types to advisor
 */
export const bulkAssignFinancingTypesController = async (
  req: Request,
  res: Response
) => {
  try {
    const { advisor_id, financing_type_ids } = req.body;

    const result = await bulkAssignFinancingTypesService({
      advisor_id,
      financing_type_ids,
    });

    return generalResponse(
      res,
      result,
      "Financing types assigned successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error bulk assigning financing types:", error);
    const statusCode = error instanceof Error && error.message === "Advisor not found" ? 404 : 500;
    return generalResponse(
      res,
      null,
      error instanceof Error ? error.message : "Failed to assign financing types",
      "error",
      statusCode
    );
  }
};
