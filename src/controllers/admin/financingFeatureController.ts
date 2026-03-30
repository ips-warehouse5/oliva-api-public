import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import {
  getAllFeatures,
  getFeatureById,
  createFeature,
  updateFeature,
} from "@/services/admin/financingFeatureService";

export const getAllFeaturesController = async (_: Request, res: Response) => {
  const data = await getAllFeatures();
  return generalResponse(res, data, "Features fetched", "success", 200);
};

export const getFeatureByIdController = async (req: Request, res: Response) => {
  const data = await getFeatureById(req.params.id);
  if (!data) return generalResponse(res, null, "Not found", "error", 404);
  return generalResponse(res, data, "Feature fetched", "success", 200);
};

export const createFeatureController = async (req: Request, res: Response) => {
  const data = await createFeature(req.body);
  return generalResponse(res, data, "Feature created", "success", 201);
};

export const updateFeatureController = async (req: Request, res: Response) => {
  await updateFeature(req.params.id, req.body);
  return generalResponse(res, null, "Feature updated", "success", 200);
};
