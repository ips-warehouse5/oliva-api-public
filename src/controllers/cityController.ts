import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createCityService,
  getAllCitiesService,
  getCityByIdService,
  updateCityService,
  deleteCityService,
  getCitiesByFinancingTypeService,
} from "@/services/cityService";

export const createCity = async (req: Request, res: Response) => {
  try {
    const { country_id, name, is_active } = req.body;

    if (!country_id || !name) {
      return generalResponse(
        res,
        null,
        "'country_id' and 'name' are required",
        "error",
        400
      );
    }

    const result = await createCityService({ country_id, name, is_active });

    return generalResponse(
      res,
      result,
      "City created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating city:", error);
    const status = error?.status ?? 500;
    const message = error?.status ? error.message : "Failed to create city";
    return generalResponse(res, null, message, "error", status);
  }
};

export const getAllCities = async (req: Request, res: Response) => {
  try {
    const { is_active, country_id } = req.query;

    const isActiveBool =
      typeof is_active === "string" ? is_active === "true" : undefined;
    const countryIdStr =
      typeof country_id === "string" ? country_id : undefined;

    const result = await getAllCitiesService({
      is_active: isActiveBool,
      country_id: countryIdStr,
    });

    return generalResponse(
      res,
      result,
      "Cities retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    return generalResponse(
      res,
      null,
      "Failed to retrieve cities",
      "error",
      500
    );
  }
};

export const getCityById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return generalResponse(res, null, "City ID is required", "error", 400);
    }
    const result = await getCityByIdService(id);
    return generalResponse(
      res,
      result,
      "City retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "City not found") {
      return generalResponse(res, null, "City not found", "error", 404);
    }
    return generalResponse(res, null, "Failed to retrieve city", "error", 500);
  }
};

export const updateCity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { country_id, name, is_active } = req.body;
    if (!id) {
      return generalResponse(res, null, "City ID is required", "error", 400);
    }
    const result = await updateCityService(id, { country_id, name, is_active });
    return generalResponse(
      res,
      result,
      "City updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "City not found") {
      return generalResponse(res, null, "City not found", "error", 404);
    }
    return generalResponse(res, null, "Failed to update city", "error", 500);
  }
};

export const deleteCity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return generalResponse(res, null, "City ID is required", "error", 400);
    }
    const result = await deleteCityService(id);
    return generalResponse(
      res,
      result,
      "City deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "City not found") {
      return generalResponse(res, null, "City not found", "error", 404);
    }
    return generalResponse(res, null, "Failed to delete city", "error", 500);
  }
};

export const getCitiesByCountryId = async (req: Request, res: Response) => {
  try {
    const { country_id } = req.params;
    if (!country_id) {
      return generalResponse(res, null, "Country ID is required", "error", 400);
    }
    const result = await getAllCitiesService({ country_id });
    return generalResponse(
      res,
      result,
      "Cities retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "Country not found") {
      return generalResponse(res, null, "Country not found", "error", 404);
    }
    return generalResponse(res, null, "Failed to retrieve cities", "error", 500);
  }
};

export const getCitiesByFinancingType = async (
  req: Request,
  res: Response
) => {
  try {
    const { financing_type_id, country_id } = req.query;

    if (!financing_type_id) {
      return generalResponse(
        res,
        null,
        "financing_type_id is required",
        "error",
        400
      );
    }

    const result = await getCitiesByFinancingTypeService(
      financing_type_id as string,
      country_id as string | undefined
    );
    return generalResponse(
      res,
      result,
      "Cities retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    return generalResponse(
      res,
      null,
      "Failed to retrieve cities",
      "error",
      500
    );
  }
};
