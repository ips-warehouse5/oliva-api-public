import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createFinancingCategoryService,
  getAllFinancingCategoriesService,
  getFinancingCategoryByIdService,
  getFinancingCategoryBySlugService,
  updateFinancingCategoryService,
  deleteFinancingCategoryService,
} from "../services/financingAdminService";

export const createFinancingCategory = async (req: Request, res: Response) => {
  try {
    const { slug, is_active, translations } = req.body;

    if (!slug) {
      return generalResponse(
        res,
        null,
        "Slug is required",
        "error",
        400
      );
    }

    if (!translations || !Array.isArray(translations) || translations.length === 0) {
      return generalResponse(
        res,
        null,
        "At least one translation is required",
        "error",
        400
      );
    }

    // Validate translations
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

      if (!translation.name || typeof translation.name !== 'string' || translation.name.trim() === '') {
        return generalResponse(
          res,
          null,
          `Translation at index ${i} must have a valid name (non-empty string)`,
          "error",
          400
        );
      }
    }

    const result = await createFinancingCategoryService({
      slug,
      is_active,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Financing category created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating financing category:", error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Financing category with this slug already exists",
        "error",
        409
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to create financing category",
      "error",
      500
    );
  }
};

export const getAllFinancingCategories = async (req: Request, res: Response) => {
  try {
    const { page, limit, include_features } = req.query;
    const languageCode = req.language?.code as string | undefined;

    // Parse page & limit safely
    const pageNum =
      page !== undefined && page !== null && String(page).trim() !== ""
        ? Number(page)
        : undefined;

    const limitNum =
      limit !== undefined && limit !== null && String(limit).trim() !== ""
        ? Number(limit)
        : undefined;

    // Parse include_features: accepts 'true'/'1' (case-insensitive)
    const includeFeatures =
      typeof include_features === "string"
        ? /^(true|1)$/i.test(include_features)
        : false;

    // Validate numbers if provided
    if (
      (pageNum !== undefined && (!Number.isInteger(pageNum) || pageNum < 1)) ||
      (limitNum !== undefined && (!Number.isInteger(limitNum) || limitNum < 1))
    ) {
      return generalResponse(
        res,
        null,
        "Page and limit must be positive integers",
        "error",
        400
      );
    }

    // Call the refactored service (object params)
    const result = await getAllFinancingCategoriesService({
      languageCode,
      includeFeatures,
      page: pageNum,   // service has defaults if undefined
      limit: limitNum, // service has defaults if undefined
    });

    return generalResponse(
      res,
      result,
      "Financing categories retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching financing categories:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve financing categories",
      "error",
      500
    );
  }
};


export const getFinancingCategoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { include_features } = req.query;
    const languageCode = req.language?.code;
    const includeFeatures = include_features === 'true';

    if (!id) {
      return generalResponse(
        res,
        null,
        "Category ID is required",
        "error",
        400
      );
    }

    const result = await getFinancingCategoryByIdService(
      id,
      languageCode,
      includeFeatures
    );

    return generalResponse(
      res,
      result,
      "Financing category retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching financing category:", error);

    if (error.message === 'Financing category not found') {
      return generalResponse(
        res,
        null,
        "Financing category not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to retrieve financing category",
      "error",
      500
    );
  }
};

export const getFinancingCategoryBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { include_features } = req.query;
    const languageCode = req.language?.code;
    const includeFeatures = include_features === 'true';

    if (!slug) {
      return generalResponse(
        res,
        null,
        "Category slug is required",
        "error",
        400
      );
    }

    const result = await getFinancingCategoryBySlugService(
      slug,
      languageCode,
      includeFeatures
    );

    return generalResponse(
      res,
      result,
      "Financing category retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching financing category by slug:", error);

    if (error.message === 'Financing category not found') {
      return generalResponse(
        res,
        null,
        "Financing category not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to retrieve financing category",
      "error",
      500
    );
  }
};

export const updateFinancingCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { slug, is_active, translations } = req.body;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Category ID is required",
        "error",
        400
      );
    }

    // Validate translations if provided
    if (translations && Array.isArray(translations)) {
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

        if (!translation.name || typeof translation.name !== 'string' || translation.name.trim() === '') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must have a valid name (non-empty string)`,
            "error",
            400
          );
        }
      }
    }

    const result = await updateFinancingCategoryService(id, {
      slug,
      is_active,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Financing category updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating financing category:", error);

    if (error.message === 'Financing category not found') {
      return generalResponse(
        res,
        null,
        "Financing category not found",
        "error",
        404
      );
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Financing category with this slug already exists",
        "error",
        409
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to update financing category",
      "error",
      500
    );
  }
};

export const deleteFinancingCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Category ID is required",
        "error",
        400
      );
    }

    const result = await deleteFinancingCategoryService(id);

    return generalResponse(
      res,
      result,
      "Financing category deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting financing category:", error);

    if (error.message === 'Financing category not found') {
      return generalResponse(
        res,
        null,
        "Financing category not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to delete financing category",
      "error",
      500
    );
  }
};