import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import {
  getAllFinancingApplications,
  getFinancingApplicationById,
  updateFinancingApplicationStatus,
  deleteFinancingApplicationById,
} from "@/services/admin/financingApplicationService";

export const getAllFinancingApplicationsController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getAllFinancingApplications(req.query);
    return generalResponse(res, data, "Applications fetched", "success", 200);
  } catch (err: any) {
    console.error("Admin getAllFinancingApplications error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      "error",
      500
    );
  }
};

export const getFinancingApplicationByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getFinancingApplicationById(req.params.id);
    if (!data)
      return generalResponse(res, null, "Application not found", "error", 404);
    return generalResponse(res, data, "Application fetched", "success", 200);
  } catch (err: any) {
    console.error("Admin getFinancingApplicationById error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      "error",
      500
    );
  }
};

export const updateFinancingApplicationStatusController = async (
  req: Request,
  res: Response
) => {
  try {
    await updateFinancingApplicationStatus(req.params.id, req.body.status);
    return generalResponse(res, null, "Status updated", "success", 200);
  } catch (err: any) {
    console.error("Admin updateFinancingApplicationStatus error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      "error",
      500
    );
  }
};

export const deleteFinancingApplicationController = async (
  req: Request,
  res: Response
) => {
  try {
    await deleteFinancingApplicationById(req.params.id);
    return generalResponse(res, null, "Application deleted", "success", 200);
  } catch (err: any) {
    console.error("Admin deleteFinancingApplication error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      "error",
      500
    );
  }
};
