import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  updateResaleDetails,
  updateResaleSeo,
  updateResaleMedia,
  overrideResaleLabels,
} from "@/services/admin/resaleService";

export const updateResaleDetailsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateResaleDetails(req.params.id, req.body, transaction);
    await transaction.commit();
    return generalResponse(res, null, "Resale details updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Resale details update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update resale details",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateResaleSeoController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateResaleSeo(req.params.id, req.body, transaction);
    await transaction.commit();
    return generalResponse(res, null, "SEO updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("SEO update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update SEO",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateResaleMediaController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateResaleMedia(req.params.id, req.body, transaction);
    await transaction.commit();
    return generalResponse(res, null, "Media updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Media update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update media",
      "error",
      error.statusCode || 500
    );
  }
};

export const overrideResaleLabelsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await overrideResaleLabels(req.params.id, req.body.labels, transaction);
    await transaction.commit();
    return generalResponse(res, null, "Labels overridden", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Label override failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to override labels",
      "error",
      error.statusCode || 500
    );
  }
};
