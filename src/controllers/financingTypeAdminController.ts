import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createFinancingTypeService,
  getAllFinancingTypesService,
  getFinancingTypeByIdService,
  getFinancingTypeBySlugService,
  updateFinancingTypeService,
  deleteFinancingTypeService,
} from "../services/financingTypeAdminService";

export const createFinancingType = async (req: Request, res: Response) => {
  try {
    // Get category ID from params (nested route) or body (standalone route)
    const categoryIdFromParams = req.params.categoryId;
    const { financing_category_id, slug, is_active, translations } = req.body;

    const categoryId = categoryIdFromParams || financing_category_id;

    if (!categoryId) {
      return generalResponse(
        res,
        null,
        "Financing category ID is required",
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

      if (!translation.title || typeof translation.title !== 'string' || translation.title.trim() === '') {
        return generalResponse(
          res,
          null,
          `Translation at index ${i} must have a valid title (non-empty string)`,
          "error",
          400
        );
      }
    }

    const result = await createFinancingTypeService({
      financing_category_id: categoryId,
      slug,
      is_active,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Financing type created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating financing type:", error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Financing type with this slug already exists",
        "error",
        409
      );
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return generalResponse(
        res,
        null,
        "Invalid financing category ID",
        "error",
        400
      );
    }

    return generalResponse(
      res,
      null,
      error.message || "Failed to create financing type",
      "error",
      500
    );
  }
};

export const getAllFinancingTypes = async (req: Request, res: Response) => {
  try {
    // Get category ID from params (nested route) or query (standalone route)
    const categoryIdFromParams = req.params.categoryId;
    const { page, limit, category_id } = req.query;
    const languageCode = req.language?.code as string | undefined;

    const categoryId = categoryIdFromParams || (category_id as string | undefined);

    const pageNum =
      page !== undefined && page !== null && String(page).trim() !== ""
        ? Number(page)
        : undefined;

    const limitNum =
      limit !== undefined && limit !== null && String(limit).trim() !== ""
        ? Number(limit)
        : undefined;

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

    const result = await getAllFinancingTypesService({
      languageCode,
      categoryId: categoryId,
      page: pageNum,
      limit: limitNum,
    });

    return generalResponse(
      res,
      result,
      "Financing types retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching financing types:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve financing types",
      "error",
      500
    );
  }
};

export const getFinancingTypeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const languageCode = req.language?.code;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Financing type ID is required",
        "error",
        400
      );
    }

    const result = await getFinancingTypeByIdService(id, languageCode);

    return generalResponse(
      res,
      result,
      "Financing type retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching financing type:", error);

    if (error.message === 'Financing type not found') {
      return generalResponse(
        res,
        null,
        "Financing type not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to retrieve financing type",
      "error",
      500
    );
  }
};

export const getFinancingTypeBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const languageCode = req.language?.code;

    if (!slug) {
      return generalResponse(
        res,
        null,
        "Financing type slug is required",
        "error",
        400
      );
    }

    const result = await getFinancingTypeBySlugService(slug, languageCode);

    return generalResponse(
      res,
      result,
      "Financing type retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching financing type by slug:", error);

    if (error.message === 'Financing type not found') {
      return generalResponse(
        res,
        null,
        "Financing type not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to retrieve financing type",
      "error",
      500
    );
  }
};

export const updateFinancingType = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { financing_category_id, slug, is_active, translations } = req.body;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Financing type ID is required",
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

        if (!translation.title || typeof translation.title !== 'string' || translation.title.trim() === '') {
          return generalResponse(
            res,
            null,
            `Translation at index ${i} must have a valid title (non-empty string)`,
            "error",
            400
          );
        }
      }
    }

    const result = await updateFinancingTypeService(id, {
      financing_category_id,
      slug,
      is_active,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Financing type updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating financing type:", error);

    if (error.message === 'Financing type not found') {
      return generalResponse(
        res,
        null,
        "Financing type not found",
        "error",
        404
      );
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Financing type with this slug already exists",
        "error",
        409
      );
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return generalResponse(
        res,
        null,
        "Invalid financing category ID",
        "error",
        400
      );
    }

    return generalResponse(
      res,
      null,
      error.message || "Failed to update financing type",
      "error",
      500
    );
  }
};

export const deleteFinancingType = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Financing type ID is required",
        "error",
        400
      );
    }

    const result = await deleteFinancingTypeService(id);

    return generalResponse(
      res,
      result,
      "Financing type deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting financing type:", error);

    if (error.message === 'Financing type not found') {
      return generalResponse(
        res,
        null,
        "Financing type not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to delete financing type",
      "error",
      500
    );
  }
};
