import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createLenderService,
  getAllLendersService,
  getLenderByIdService,
  updateLenderService,
  deleteLenderService,
} from "../services/lenderAdminService";

export const createLender = async (req: Request, res: Response) => {
  try {
    const { name, logo_asset_url, translations } = req.body;

    if (!name) {
      return generalResponse(
        res,
        null,
        "Name is required",
        "error",
        400
      );
    }

    // Validate translations if provided
    if (translations) {
      if (!Array.isArray(translations)) {
        return generalResponse(
          res,
          null,
          "Translations must be an array",
          "error",
          400
        );
      }

      for (let i = 0; i < translations.length; i++) {
        const translation = translations[i];

        if (!translation || typeof translation !== 'object') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must be an object`,
            "error",
            400
          );
        }

        if (!translation.lang_code || typeof translation.lang_code !== 'string' || translation.lang_code.trim() === '') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must have a valid lang_code (non-empty string)`,
            "error",
            400
          );
        }

        if (!translation.display_name || typeof translation.display_name !== 'string' || translation.display_name.trim() === '') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must have a valid display_name (non-empty string)`,
            "error",
            400
          );
        }
      }
    }

    const result = await createLenderService({
      name,
      logo_asset_url,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Lender created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating lender:", error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Lender with this name already exists",
        "error",
        409
      );
    }

    return generalResponse(
      res,
      null,
      error.message || "Failed to create lender",
      "error",
      500
    );
  }
};

export const getAllLenders = async (req: Request, res: Response) => {
  try {
    const { page, limit } = req.query;
    const languageCode = req.language?.code;

    const pageNum = page ? parseInt(page as string) : undefined;
    const limitNum = limit ? parseInt(limit as string) : undefined;

    if ((pageNum && pageNum < 1) || (limitNum && limitNum < 1)) {
      return generalResponse(
        res,
        null,
        "Page and limit must be positive integers",
        "error",
        400
      );
    }

    const result = await getAllLendersService(
      languageCode,
      pageNum,
      limitNum
    );

    return generalResponse(
      res,
      result,
      "Lenders retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching lenders:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve lenders",
      "error",
      500
    );
  }
};

export const getLenderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const languageCode = req.language?.code;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Lender ID is required",
        "error",
        400
      );
    }

    const result = await getLenderByIdService(id, languageCode);

    return generalResponse(
      res,
      result,
      "Lender retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching lender:", error);

    if (error.message === 'Lender not found') {
      return generalResponse(
        res,
        null,
        "Lender not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to retrieve lender",
      "error",
      500
    );
  }
};

export const updateLender = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, logo_asset_url, translations } = req.body;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Lender ID is required",
        "error",
        400
      );
    }

    // Validate translations if provided
    if (translations) {
      if (!Array.isArray(translations)) {
        return generalResponse(
          res,
          null,
          "Translations must be an array",
          "error",
          400
        );
      }

      for (let i = 0; i < translations.length; i++) {
        const translation = translations[i];

        if (!translation || typeof translation !== 'object') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must be an object`,
            "error",
            400
          );
        }

        if (!translation.lang_code || typeof translation.lang_code !== 'string' || translation.lang_code.trim() === '') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must have a valid lang_code (non-empty string)`,
            "error",
            400
          );
        }

        if (!translation.display_name || typeof translation.display_name !== 'string' || translation.display_name.trim() === '') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must have a valid display_name (non-empty string)`,
            "error",
            400
          );
        }
      }
    }

    const result = await updateLenderService(id, {
      name,
      logo_asset_url,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Lender updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating lender:", error);

    if (error.message === 'Lender not found') {
      return generalResponse(
        res,
        null,
        "Lender not found",
        "error",
        404
      );
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Lender with this name already exists",
        "error",
        409
      );
    }

    return generalResponse(
      res,
      null,
      error.message || "Failed to update lender",
      "error",
      500
    );
  }
};

export const deleteLender = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Lender ID is required",
        "error",
        400
      );
    }

    const result = await deleteLenderService(id);

    return generalResponse(
      res,
      result,
      "Lender deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting lender:", error);

    if (error.message === 'Lender not found') {
      return generalResponse(
        res,
        null,
        "Lender not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to delete lender",
      "error",
      500
    );
  }
};