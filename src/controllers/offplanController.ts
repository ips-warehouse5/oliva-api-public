import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  createUnitsForProject,
  getPaymentPlans,
  getProject,
  getTimeline,
  getUnitById,
  getUnits,
} from "@/services/offplanService";
import { getDescription } from "@/services/resaleService";
import { Request, Response } from "express";

export const getProjectController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getProject(id, tx);
    await tx.commit();
    if (!data)
      return generalResponse(res, null, "Project not found", "error", 404);
    return generalResponse(
      res,
      data,
      "Offplan project fetched",
      "success",
      200
    );
  } catch (err: any) {
    await tx.rollback();
    console.error("Offplan getProject error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getTimelineController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getTimeline(id, tx);
    await tx.commit();
    if (!data)
      return generalResponse(res, null, "Timeline not found", "error", 404);
    return generalResponse(res, data, "Timeline fetched", "success", 200);
  } catch (err: any) {
    tx.rollback();
    console.error("Offplan getTimeline error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getUnitsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getUnits(id, tx);
    await tx.commit();
    return generalResponse(res, data || [], "Units fetched", "success", 200);
  } catch (err: any) {
    await tx.rollback();
    console.error("Offplan getUnits error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getPaymentPlansController = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getPaymentPlans(id, tx);
    await tx.commit();
    return generalResponse(
      res,
      data || [],
      "Payment plans fetched",
      "success",
      200
    );
  } catch (err: any) {
    await tx.rollback();
    console.error("Offplan getPaymentPlans error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getDescriptionController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getDescription(id, tx);
    await tx.commit();
    if (!data)
      return generalResponse(res, null, "Description not found", "error", 404);
    return generalResponse(
      res,
      data,
      "Offplan description fetched",
      "success",
      200
    );
  } catch (err: any) {
    await tx.rollback();
    console.error("Offplan getDescription error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const createUnitsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const units = req.body.units;
    const created = await createUnitsForProject(id, units, tx);
    await tx.commit();
    return generalResponse(res, created, "Units created", "success", 201);
  } catch (err: any) {
    await tx.rollback();
    console.error("createUnits error", err);
    return generalResponse(
      res,
      null,
      err.message || "Failed to create units",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getUnitByIdController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id: listingId, unitId } = req.params;
    const unit = await getUnitById(listingId, unitId, tx);
    await tx.commit();
    if (!unit) {
      return generalResponse(res, null, "Unit not found", "error", 404);
    }

    return generalResponse(res, unit, "Unit fetched", "success", 200);
  } catch (err: any) {
    await tx.rollback();
    console.error("Offplan getUnitById error:", err);
    return generalResponse(
      res,
      null,
      err.message || "Failed to fetch unit",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};
