import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createEmploymentStatusService,
  updateEmploymentStatusService,
  deleteEmploymentStatusService,
  getEmploymentStatusByIdService,
  getAllEmploymentStatusesService,
  addEmploymentStatusToLenderProductService,
  removeEmploymentStatusFromLenderProductService,
} from "../services/employmentStatusService";

export const createEmploymentStatus = async (req: Request, res: Response) => {
  try {
    const { code, label, is_active, sort_order } = req.body;

    const result = await createEmploymentStatusService({
      code,
      label,
      is_active,
      sort_order,
    });

    return generalResponse(
      res,
      result,
      "Employment status created successfully",
      "success",
      201
    );
  } catch (error) {
    console.error("Error creating employment status:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create employment status",
      "error",
      500
    );
  }
};

export const updateEmploymentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { code, label, is_active, sort_order } = req.body;

    const result = await updateEmploymentStatusService(id, {
      code,
      label,
      is_active,
      sort_order,
    });

    return generalResponse(
      res,
      result,
      "Employment status updated successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error updating employment status:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update employment status",
      "error",
      500
    );
  }
};

export const deleteEmploymentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await deleteEmploymentStatusService(id);

    return generalResponse(
      res,
      null,
      "Employment status deleted successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error deleting employment status:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to delete employment status",
      "error",
      500
    );
  }
};

export const getEmploymentStatusById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await getEmploymentStatusByIdService(id);

    return generalResponse(
      res,
      result,
      "Employment status retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching employment status:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve employment status",
      "error",
      500
    );
  }
};

export const getAllEmploymentStatuses = async (req: Request, res: Response) => {
  try {
    const {is_active } = req.query;

    const result = await getAllEmploymentStatusesService({
      is_active: is_active !== undefined ? is_active === 'true' : undefined,
    });

    return generalResponse(
      res,
      result,
      "Employment statuses retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching employment statuses:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve employment statuses",
      "error",
      500
    );
  }
};

export const addEmploymentStatusToLenderProduct = async (req: Request, res: Response) => {
  try {
    const { lender_product_id, employment_status_id } = req.body;

    const result = await addEmploymentStatusToLenderProductService(
      lender_product_id,
      employment_status_id
    );

    return generalResponse(
      res,
      result,
      "Employment status added to lender product successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error adding employment status to lender product:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to add employment status to lender product",
      "error",
      500
    );
  }
};

export const removeEmploymentStatusFromLenderProduct = async (req: Request, res: Response) => {
  try {
    const { lender_product_id, employment_status_id } = req.body;

    const result = await removeEmploymentStatusFromLenderProductService(
      lender_product_id,
      employment_status_id
    );

    return generalResponse(
      res,
      result,
      "Employment status removed from lender product successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error removing employment status from lender product:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to remove employment status from lender product",
      "error",
      500
    );
  }
};