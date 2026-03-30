import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  updateTimeline,
  updateProjectDetails,
  updatePaymentPlan,
  updateOffPlanSeo,
  updateOffPlanMedia,
  overrideOffPlanLabels,
} from "@/services/admin/offplanService";

export const updateOffPlanTimelineController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateTimeline(req.params.id, req.body, transaction);
    await transaction.commit();
    return generalResponse(res, null, "Timeline updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Timeline update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update timeline",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateOffPlanProjectDetailsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateProjectDetails(req.params.id, req.body, transaction);
    await transaction.commit();
    return generalResponse(
      res,
      null,
      "Project details updated",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Project details update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update project details",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateOffPlanPaymentPlanController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updatePaymentPlan(req.params.id, req.body.plans, transaction);
    await transaction.commit();
    return generalResponse(res, null, "Payment plan updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Payment plan update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update payment plan",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateOffPlanSeoController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateOffPlanSeo(req.params.id, req.body, transaction);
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

export const updateOffPlanMediaController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateOffPlanMedia(req.params.id, req.body, transaction);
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

export const overrideOffPlanLabelsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await overrideOffPlanLabels(req.params.id, req.body.labels, transaction);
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
