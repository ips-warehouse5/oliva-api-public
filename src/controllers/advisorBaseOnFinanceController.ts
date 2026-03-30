import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  getAdvisorByFinancingType,
  getAllAdvisorsWithFinancingTypes,
  getAdvisorById,
} from "../services/advisorBaseOnFinanceService";

/**
 * @route   GET /api/advisors/assign
 * @desc    Get advisor by financing type or default advisor
 * @access  Public
 * @query   financing_type_id - Optional UUID of financing type
 */
export const getAssignedAdvisorController = async (req: Request, res: Response) => {
  try {
    const { financing_type_id } = req.query;

    // Get language from global language extraction middleware
    const language = req.language?.code || "en";

    // Validate UUID format if provided
    if (financing_type_id && !isValidUUID(financing_type_id as string)) {
      return generalResponse(
        res,
        null,
        "Invalid financing type ID format",
        "error",
        400
      );
    }

    const result = await getAdvisorByFinancingType(financing_type_id as string, language);

    if (!result.success) {
      return generalResponse(res, null, result.message, "error", 404);
    }

    return generalResponse(
      res,
      result.data,
      result.message,
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error in getAssignedAdvisorController:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

/**
 * @route   GET /api/advisors
 * @desc    Get all advisors with their financing types
 * @access  Private/Admin
 */
export const getAllAdvisorsController = async (req: Request, res: Response) => {
  try {
    const language = req.language?.code || "en";
    const result = await getAllAdvisorsWithFinancingTypes(language);

    if (!result.success) {
      return generalResponse(res, null, result.message, "error", 400);
    }

    return generalResponse(
      res,
      result.data,
      result.message,
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error in getAllAdvisorsController:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

/**
 * @route   GET /api/advisors/:id
 * @desc    Get advisor by ID with financing types
 * @access  Private
 */
export const getAdvisorController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const language = req.language?.code || "en";

    if (!isValidUUID(id)) {
      return generalResponse(
        res,
        null,
        "Invalid advisor ID format",
        "error",
        400
      );
    }

    const result = await getAdvisorById(id, language);

    if (!result.success) {
      return generalResponse(res, null, result.message, "error", 404);
    }

    return generalResponse(
      res,
      result.data,
      result.message,
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error in getAdvisorController:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

// Helper function to validate UUID
const isValidUUID = (uuid: string): boolean => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};