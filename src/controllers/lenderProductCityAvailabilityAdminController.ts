import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createLenderProductCityAvailabilityService,
  updateLenderProductCityAvailabilityService,
  deleteLenderProductCityAvailabilityService,
  getLenderProductCityAvailabilityByIdService,
  getAllLenderProductCityAvailabilitiesService,
  getLenderProductAvailabilitiesByCityService,
  getCityAvailabilitiesByLenderProductService,
  bulkCreateLenderProductCityAvailabilitiesService,
} from "../services/lenderProductCityAvailabilityAdminService";

export const createLenderProductCityAvailability = async (req: Request, res: Response) => {
  try {
    const { lender_product_id, city_id, is_active } = req.body;

    const result = await createLenderProductCityAvailabilityService({
      lender_product_id,
      city_id,
      is_active,
    });

    return generalResponse(
      res,
      result,
      "Lender product city availability created successfully",
      "success",
      201
    );
  } catch (error) {
    console.error("Error creating lender product city availability:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create lender product city availability",
      "error",
      500
    );
  }
};

export const updateLenderProductCityAvailability = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { lender_product_id, city_id, is_active } = req.body;

    const result = await updateLenderProductCityAvailabilityService(id, {
      lender_product_id,
      city_id,
      is_active,
    });

    return generalResponse(
      res,
      result,
      "Lender product city availability updated successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error updating lender product city availability:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update lender product city availability",
      "error",
      500
    );
  }
};

export const deleteLenderProductCityAvailability = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await deleteLenderProductCityAvailabilityService(id);

    return generalResponse(
      res,
      null,
      "Lender product city availability deleted successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error deleting lender product city availability:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to delete lender product city availability",
      "error",
      500
    );
  }
};

export const getLenderProductCityAvailabilityById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await getLenderProductCityAvailabilityByIdService(id);

    return generalResponse(
      res,
      result,
      "Lender product city availability retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching lender product city availability:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve lender product city availability",
      "error",
      500
    );
  }
};

export const getAllLenderProductCityAvailabilities = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      is_active,
      lender_product_id,
      city_id
    } = req.query;

    const result = await getAllLenderProductCityAvailabilitiesService({
      page: Number(page),
      limit: Number(limit),
      is_active: is_active !== undefined ? is_active === 'true' : undefined,
      lender_product_id: lender_product_id as string,
      city_id: city_id as string,
    });

    return generalResponse(
      res,
      result,
      "Lender product city availabilities retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching lender product city availabilities:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve lender product city availabilities",
      "error",
      500
    );
  }
};

export const getLenderProductAvailabilitiesByCity = async (req: Request, res: Response) => {
  try {
    const { city_id } = req.params;

    const result = await getLenderProductAvailabilitiesByCityService(city_id);

    return generalResponse(
      res,
      result,
      "Lender product availabilities by city retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching lender product availabilities by city:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve lender product availabilities by city",
      "error",
      500
    );
  }
};

export const getCityAvailabilitiesByLenderProduct = async (req: Request, res: Response) => {
  try {
    const { lender_product_id } = req.params;

    const result = await getCityAvailabilitiesByLenderProductService(lender_product_id);

    return generalResponse(
      res,
      result,
      "City availabilities by lender product retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching city availabilities by lender product:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve city availabilities by lender product",
      "error",
      500
    );
  }
};

export const bulkCreateLenderProductCityAvailabilities = async (req: Request, res: Response) => {
  try {
    const { availabilities } = req.body;

    if (!Array.isArray(availabilities) || availabilities.length === 0) {
      return generalResponse(
        res,
        null,
        "Availabilities array is required and must not be empty",
        "error",
        400
      );
    }

    const result = await bulkCreateLenderProductCityAvailabilitiesService(availabilities);

    return generalResponse(
      res,
      result,
      "Lender product city availabilities created successfully",
      "success",
      201
    );
  } catch (error) {
    console.error("Error bulk creating lender product city availabilities:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to bulk create lender product city availabilities",
      "error",
      500
    );
  }
};