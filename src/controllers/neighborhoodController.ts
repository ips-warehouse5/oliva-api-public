import generalResponse from "@/helpers/generalResponse";
import {
  getComps,
  getDeepDive,
  getMarket,
} from "@/services/neighborhoodService";
import { Request, Response } from "express";

export const getMarketController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getMarket(id);
    if (!data)
      return generalResponse(res, null, "Market data not found", "error", 404);
    return generalResponse(res, data, "Market fetched", "success", 200);
  } catch (err: any) {
    console.error("Neighborhood getMarket error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getCompsController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getComps(id);
    if (!data)
      return generalResponse(res, null, "Comps not found", "error", 404);
    return generalResponse(res, data, "Comps fetched", "success", 200);
  } catch (err: any) {
    console.error("Neighborhood getComps error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getDeepDiveController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getDeepDive(id);
    if (!data)
      return generalResponse(res, null, "Deep dive not found", "error", 404);
    return generalResponse(res, data, "Deep dive fetched", "success", 200);
  } catch (err: any) {
    console.error("Neighborhood getDeepDive error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};
