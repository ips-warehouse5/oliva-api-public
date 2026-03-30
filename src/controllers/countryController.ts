import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createCountryService,
  getAllCountriesService,
  getCountryByIdService,
  updateCountryService,
  deleteCountryService,
  getCountriesByFinancingTypeService,
} from "../services/countryService";

export const createCountry = async (req: Request, res: Response) => {
  try {
    const { name, iso_code, flag_url, is_active } = req.body;
    console.log("req.body", req.body);

    if (!name || !iso_code) {
      return generalResponse(
        res,
        null,
        "'name' and 'iso_code' are required",
        "error",
        400
      );
    }

    if (iso_code && iso_code.length > 3) {
      return generalResponse(
        res,
        null,
        "iso_code must be at most 3 characters",
        "error",
        400
      );
    }

    const result = await createCountryService({
      name,
      iso_code,
      flag_url,
      is_active,
    });

    return generalResponse(
      res,
      result,
      "Country created successfully",
      "success",
      201
    );
  } catch (error: any) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return generalResponse(
        res,
        null,
        "Country with this ISO code already exists",
        "error",
        409
      );
    }

    return generalResponse(res, null, "Failed to create country", "error", 500);
  }
};

export const getAllCountries = async (req: Request, res: Response) => {
  try {
    const { is_active } = req.query;

    const isActiveBool =
      typeof is_active === "string" ? is_active === "true" : undefined;


    const result = await getAllCountriesService({
      is_active: isActiveBool,
    });

    return generalResponse(
      res,
      result,
      "Countries retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    return generalResponse(
      res,
      null,
      "Failed to retrieve countries",
      "error",
      500
    );
  }
};

export const getCountryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return generalResponse(res, null, "Country ID is required", "error", 400);
    }

    const result = await getCountryByIdService(id);
    return generalResponse(
      res,
      result,
      "Country retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "Country not found") {
      return generalResponse(res, null, "Country not found", "error", 404);
    }
    return generalResponse(
      res,
      null,
      "Failed to retrieve country",
      "error",
      500
    );
  }
};

export const updateCountry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, iso_code, flag_url, is_active } = req.body;

    if (!id) {
      return generalResponse(res, null, "Country ID is required", "error", 400);
    }

    if (iso_code && iso_code.length > 3) {
      return generalResponse(
        res,
        null,
        "iso_code must be at most 3 characters",
        "error",
        400
      );
    }
    const result = await updateCountryService(id, {
      name,
      iso_code,
      flag_url,
      is_active,
    });

    return generalResponse(
      res,
      result,
      "Country updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "Country not found") {
      return generalResponse(res, null, "Country not found", "error", 404);
    }
    if (error.message && /already exists/.test(error.message)) {
      return generalResponse(res, null, error.message, "error", 409);
    }
    return generalResponse(res, null, "Failed to update country", "error", 500);
  }
};

export const deleteCountry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return generalResponse(res, null, "Country ID is required", "error", 400);
    }

    const result = await deleteCountryService(id);
    return generalResponse(
      res,
      result,
      "Country deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    if (error.message === "Country not found") {
      return generalResponse(res, null, "Country not found", "error", 404);
    }
    return generalResponse(res, null, "Failed to delete country", "error", 500);
  }
};

export const getCountriesByFinancingType = async (
  req: Request,
  res: Response
) => {
  try {
    const { financing_type_id } = req.query;

    if (!financing_type_id) {
      return generalResponse(
        res,
        null,
        "financing_type_id is required",
        "error",
        400
      );
    }

    const result = await getCountriesByFinancingTypeService(
      financing_type_id as string
    );
    return generalResponse(
      res,
      result,
      "Countries retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    return generalResponse(
      res,
      null,
      "Failed to retrieve countries",
      "error",
      500
    );
  }
};
