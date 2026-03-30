import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import { updateNeighborhoodDetails } from "@/services/admin/neighborhoodService";

export const updateNeighborhoodDetailsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateNeighborhoodDetails(req.params.id, req.body, transaction);
    await transaction.commit();
    return generalResponse(
      res,
      null,
      "Neighborhood details updated",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Neighborhood update failed:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update neighborhood",
      "error",
      error.statusCode || 500
    );
  }
};
