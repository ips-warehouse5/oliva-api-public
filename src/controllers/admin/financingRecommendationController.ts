import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import {
  getAllRecommendations,
  getRecommendationById,
  createRecommendation,
  updateRecommendation,
  deleteRecommendation,
} from "@/services/admin/financingRecommendationService";

export const getAllRecommendationsController = async (
  _: Request,
  res: Response
) => {
  const data = await getAllRecommendations();
  return generalResponse(res, data, "Recommendations fetched", "success", 200);
};

export const getRecommendationByIdController = async (
  req: Request,
  res: Response
) => {
  const data = await getRecommendationById(req.params.id);
  if (!data) return generalResponse(res, null, "Not found", "error", 404);
  return generalResponse(res, data, "Recommendation fetched", "success", 200);
};

export const createRecommendationController = async (
  req: Request,
  res: Response
) => {
  const data = await createRecommendation(req.body);
  return generalResponse(res, data, "Recommendation created", "success", 201);
};

export const updateRecommendationController = async (
  req: Request,
  res: Response
) => {
  await updateRecommendation(req.params.id, req.body);
  return generalResponse(res, null, "Recommendation updated", "success", 200);
};

export const deleteRecommendationController = async (
  req: Request,
  res: Response
) => {
  await deleteRecommendation(req.params.id);
  return generalResponse(res, null, "Recommendation deleted", "success", 200);
};
