import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import { getAddress, getDescription, getSpecs } from "@/services/resaleService";
import { Request, Response } from "express";

export const getAddressController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getAddress(id, tx);
    await tx.commit();
    if (!data)
      return generalResponse(res, null, "Address not found", "error", 404);
    
    // Format response to return country and city names instead of UUIDs
    const formattedData = {
      country: data.countryDetails?.name || null,
      city: data.cityDetails?.name || null,
      district: data.get("district"),
      geo_point: data.get("geo_point")
    };
    
    return generalResponse(res, formattedData, "Resale address fetched", "success", 200);
  } catch (err: any) {
    await tx.rollback();
    console.error("Resale getAddress error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getSpecsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const data = await getSpecs(id);
    await tx.commit();
    if (!data)
      return generalResponse(res, null, "Specs not found", "error", 404);
    return generalResponse(res, data, "Resale specs fetched", "success", 200);
  } catch (err: any) {
    await tx.rollback();
    console.error("Resale getSpecs error", err);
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
      "Resale description fetched",
      "success",
      200
    );
  } catch (err: any) {
    await tx.rollback();
    console.error("Resale getDescription error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};
