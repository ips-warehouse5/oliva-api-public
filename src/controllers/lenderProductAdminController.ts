import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  createLenderProductService,
  getAllLenderProductsService,
  getLenderProductByIdService,
  updateLenderProductService,
  deleteLenderProductService,
  getLenderProductsByLenderService,
  bulkCreateLenderProductsService,
} from "../services/lenderProductAdminService";

export const createLenderProduct = async (req: Request, res: Response) => {
  try {
    const {
      lender_id,
      financing_type_id,
      product_code,
      term_months,
      tenor_min,
      tenor_max,
      rate_type,
      headline_range_min_pct,
      headline_range_max_pct,
      min_downpayment_pct,
      max_ltv_pct,
      early_settlement_rules,
      is_active,
      translations,
    } = req.body;

    if (!lender_id || !rate_type) {
      return generalResponse(
        res,
        null,
        "Lender ID and rate type are required",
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
      }
    }

    console.log("lender_id", lender_id);

    const result = await createLenderProductService({
      lender_id,
      financing_type_id,
      product_code,
      term_months: term_months || tenor_min || tenor_max,
      rate_type,
      headline_range_min_pct,
      headline_range_max_pct,
      min_downpayment_pct,
      max_ltv_pct,
      early_settlement_rules,
      is_active,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Lender product created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error creating lender product:", error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Lender product with this combination already exists",
        "error",
        409
      );
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return generalResponse(
        res,
        null,
        "Invalid lender ID, financing type ID, or language ID",
        "error",
        400
      );
    }

    return generalResponse(
      res,
      null,
      error.message || "Failed to create lender product",
      "error",
      500
    );
  }
};

export const getAllLenderProducts = async (req: Request, res: Response) => {
  try {
    const {
      page,
      limit,
      lender_id,
      financing_category_id,
      is_active
    } = req.query;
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

    const filters: any = {};
    if (lender_id) filters.lender_id = lender_id as string;
    if (financing_category_id) filters.financing_category_id = financing_category_id as string;
    if (is_active !== undefined) filters.is_active = is_active === 'true';

    const result = await getAllLenderProductsService(
      languageCode,
      pageNum,
      limitNum,
      filters
    );

    return generalResponse(
      res,
      result,
      "Lender products retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching lender products:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve lender products",
      "error",
      500
    );
  }
};

export const getLenderProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const languageCode = req.language?.code;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Lender product ID is required",
        "error",
        400
      );
    }

    const result = await getLenderProductByIdService(id, languageCode);

    return generalResponse(
      res,
      result,
      "Lender product retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error fetching lender product:", error);

    if (error.message === 'Lender product not found') {
      return generalResponse(
        res,
        null,
        "Lender product not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to retrieve lender product",
      "error",
      500
    );
  }
};

export const updateLenderProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      lender_id,
      financing_type_id,
      product_code,
      term_months,
      rate_type,
      headline_range_min_pct,
      headline_range_max_pct,
      min_downpayment_pct,
      max_ltv_pct,
      early_settlement_rules,
      is_active,
      translations,
    } = req.body;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Lender product ID is required",
        "error",
        400
      );
    }

    const result = await updateLenderProductService(id, {
      lender_id,
      financing_type_id,
      product_code,
      term_months,
      rate_type,
      headline_range_min_pct,
      headline_range_max_pct,
      min_downpayment_pct,
      max_ltv_pct,
      early_settlement_rules,
      is_active,
      translations,
    });

    return generalResponse(
      res,
      result,
      "Lender product updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error updating lender product:", error);

    if (error.message === 'Lender product not found') {
      return generalResponse(
        res,
        null,
        "Lender product not found",
        "error",
        404
      );
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "Lender product with this combination already exists",
        "error",
        409
      );
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return generalResponse(
        res,
        null,
        "Invalid bank ID, lender ID, financing category ID, or language ID",
        "error",
        400
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to update lender product",
      "error",
      500
    );
  }
};

export const deleteLenderProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return generalResponse(
        res,
        null,
        "Lender product ID is required",
        "error",
        400
      );
    }

    const result = await deleteLenderProductService(id);

    return generalResponse(
      res,
      result,
      "Lender product deleted successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error deleting lender product:", error);

    if (error.message === 'Lender product not found') {
      return generalResponse(
        res,
        null,
        "Lender product not found",
        "error",
        404
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to delete lender product",
      "error",
      500
    );
  }
};

export const getLenderProductsByLender = async (req: Request, res: Response) => {
  try {
    const { lender_id } = req.params;
    const languageCode = req.language?.code;

    if (!lender_id) {
      return generalResponse(
        res,
        null,
        "Lender ID is required",
        "error",
        400
      );
    }

    const result = await getLenderProductsByLenderService(lender_id, languageCode);

    return generalResponse(
      res,
      result,
      "Lender products retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching lender products by lender:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve lender products",
      "error",
      500
    );
  }
};

export const bulkCreateLenderProducts = async (req: Request, res: Response) => {
  try {
    const { products } = req.body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return generalResponse(
        res,
        null,
        "Products array is required and must contain at least one product",
        "error",
        400
      );
    }

    if (products.length > 50) {
      return generalResponse(
        res,
        null,
        "Cannot create more than 50 products at once",
        "error",
        400
      );
    }

    // Validate that all products have required fields
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      if (!product.lender_id || !product.rate_type) {
        return generalResponse(
          res,
          null,
          `Product at index ${i}: Lender ID and rate type are required`,
          "error",
          400
        );
      }
    }

    const result = await bulkCreateLenderProductsService(products);

    return generalResponse(
      res,
      result,
      "Lender products created successfully",
      "success",
      201
    );
  } catch (error: any) {
    console.error("Error bulk creating lender products:", error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return generalResponse(
        res,
        null,
        "One or more lender products with the same combination already exist",
        "error",
        409
      );
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return generalResponse(
        res,
        null,
        "Invalid bank ID, lender ID, financing category ID, or language ID in one or more products",
        "error",
        400
      );
    }

    return generalResponse(
      res,
      null,
      "Failed to create lender products",
      "error",
      500
    );
  }
};