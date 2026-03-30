import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  getAllFinancingOptions,
  getFinancingCategories as getFinancingCategoriesService,
  getFinancingTypesByCategory as getFinancingTypesByCategoryService,
  getFinancingMeta,
  getDocumentsByEmploymentStatusWithTranslations,
} from "../services/financingService";
import { getFinancingRecommendationsService } from "../services/financingRecommendationService";
import {
  findOneLanguage,
  findDefaultLanguage,
} from "../repositories/LanguageRepository";
import {
  calculateComplete,
  calculateDetailedComparison,
  calculateSingleProduct,
} from "@/services/mortgageCalculationService";
import { ExtendedCalculationInput } from "./mortgageController";
import { db } from "../models";
import { shortenUrl } from "@/helpers/common";

export const getFinancingOptions = async (req: Request, res: Response) => {
  try {
    const { code: languageCode } = req.language;

    const result = await getAllFinancingOptions({
      lang: languageCode,
    });

    return generalResponse(
      res,
      result,
      "Financing options retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching financing options:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve financing options",
      "error",
      500
    );
  }
};

export const getFinancingCategories = async (req: Request, res: Response) => {
  try {
    const { language_id } = req.query;
    let languageCode = null;

    if (language_id) {
      const language = await findOneLanguage({
        where: { id: language_id, is_active: true, deleted_at: null },
      });
      languageCode = language?.code;
    }

    if (!languageCode) {
      const defaultLanguage = await findDefaultLanguage();
      languageCode = defaultLanguage?.code || "en";
    }

    const result = await getFinancingCategoriesService({
      lang: languageCode,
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

export const getFinancingTypesByCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const { categorySlug } = req.params;

    const { code: languageCode } = req.language;
    const result = await getFinancingTypesByCategoryService(categorySlug, {
      lang: languageCode,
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

export const getMeta = async (req: Request, res: Response) => {
  try {
    const { code: languageCode } = req.language;

    const result = await getFinancingMeta({
      lang: languageCode,
    });

    return generalResponse(
      res,
      result,
      "Financing metadata retrieved successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error fetching financing metadata:", error);
    return generalResponse(
      res,
      null,
      "Failed to retrieve financing metadata",
      "error",
      500
    );
  }
};

/**
 * POST /api/v1/financing/recommend
 * Main calculation endpoint - returns all features: recommendations, cash-at-close, debt snapshot, lifetime cost
 */
export async function estimate(req: Request, res: Response) {
  try {
    const {
      purchase_price,
      down_payment,
      country_id,
      city_id,
      employment_status_id,
      monthly_income,
      financing_required,
      investment_available,
      repayment_period,
      financing_type_id,
      page = 1,
      limit = 10,
    } = req.body;

    // Get user_id from optionalAuthMiddleware
    const user_id = (req as any).user?.id || null;

    // Get language from global language extraction middleware
    const language = req.language?.code || "en";
    const userResidenceCode = req.user?.residence_status_code || "national";
    const input: ExtendedCalculationInput = {
      purchase_price,
      down_payment,
      city_id: city_id,
      location_code: city_id,
      user_id,
      language,
      employment_status: employment_status_id,
      monthly_income,
      financing_required,
      investment_available,
      repayment_period: repayment_period || 20,
      financing_type_id: financing_type_id,
      residence_status_code: userResidenceCode,
    };

    // Validate required fields
    if (!purchase_price || !down_payment) {
      return generalResponse(
        res,
        null,
        "purchase_price and down_payment are required",
        "error",
        400
      );
    }

    if (!country_id) {
      return generalResponse(res, null, "country_id is required", "error", 400);
    }

    if (!city_id) {
      return generalResponse(res, null, "city_id is required", "error", 400);
    }

    if (!employment_status_id) {
      return generalResponse(
        res,
        null,
        "employment_status_id is required",
        "error",
        400
      );
    }

    // Calculate enhanced recommendations with all three features
    const result = await calculateComplete(input);
    console.log("result: ", JSON.stringify(result));

    // Apply pagination to recommendations
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedRecommendations = result.recommendations.slice(
      startIndex,
      endIndex
    );
    const totalRecommendations = result.recommendations.length;
    const totalPages = Math.ceil(totalRecommendations / limit);

    return generalResponse(
      res,
      {
        session_id: result.session_id,
        language: language,
        // input_params: input,
        pagination: {
          currentPage: page,
          totalItems: totalRecommendations,
          totalPages: totalPages,
        },
        // summary: {
        //   total_recommendations: result.available_finance,
        //   best_interest_rate: result.summary.best_interest_rate,
        //   lowest_monthly_payment: result.summary.lowest_monthly_payment,
        //   lowest_cash_required: result.summary.lowest_cash_required,
        //   lowest_lifetime_cost: result.summary.lowest_lifetime_cost,
        //   potential_savings: {
        //     monthly_payment:
        //       result.recommendations.length > 1
        //         ? Math.max(
        //             ...result.recommendations.map((r) => r.monthly_payment)
        //           ) -
        //           Math.min(
        //             ...result.recommendations.map((r) => r.monthly_payment)
        //           )
        //         : 0,
        //     cash_required:
        //       result.recommendations.length > 1
        //         ? Math.max(
        //             ...result.recommendations.map((r) => r.required_day_one)
        //           ) -
        //           Math.min(
        //             ...result.recommendations.map((r) => r.required_day_one)
        //           )
        //         : 0,
        //     lifetime_cost:
        //       result.recommendations.length > 1
        //         ? Math.max(
        //             ...result.recommendations.map(
        //               (r) => r.lifetime_cost.grand_total_paid
        //             )
        //           ) -
        //           Math.min(
        //             ...result.recommendations.map(
        //               (r) => r.lifetime_cost.grand_total_paid
        //             )
        //           )
        //         : 0,
        //   },
        // },
        recommendations: paginatedRecommendations.map((rec) => ({
          // Basic info
          id: rec.id,
          lender_id: rec.lender_id,
          lender_name: rec.lender_name,
          lender_logo: (rec as any).logo_asset_url ?? null,
          product_title: rec.product_title,
          product_description: null,
          interest_rate: Number(rec.interest_rate).toFixed(2),
          monthly_payment: rec.monthly_payment,
          loan_amount: rec.loan_amount,

          // FEATURE 1: Cash-at-Close
          cash_at_close: {
            down_payment: rec.cash_at_close.down_payment,
            purchase_cost: rec.cash_at_close.purchase_cost,
            total_cash_required_day_one:
              rec.cash_at_close.total_cash_required_day_one,
            // breakdown: rec.cash_at_close.breakdown_details,
            breakdown: rec.fee_breakdown,
          },

          // FEES: Localized fee breakdown
          fees: rec.fee_breakdown,

          // FEATURE 2: Debt Snapshot
          debt_snapshot: {
            loan_amount: rec.debt_snapshot.loan_amount,
            nominal_rate: Number(rec.debt_snapshot.nominal_rate ?? 0).toFixed(
              2
            ),
            amortisation_profile: rec.debt_snapshot.amortisation_profile,
            monthly_payment: rec.debt_snapshot.monthly_payment,
            total_interest_over_term:
              rec.debt_snapshot.total_interest_over_term,
          },

          // FEATURE 3: Lifetime Cost
          lifetime_cost: {
            purchase_price: rec.lifetime_cost.purchase_price,
            total_purchase_cost: rec.lifetime_cost.total_purchase_cost,
            // amortisation_profile: rec.lifetime_cost.amortisation_profile,
            total_interest: rec.lifetime_cost.total_interest,
            grand_total_paid: rec.lifetime_cost.grand_total_paid,
            interest_percentage: rec.lifetime_cost.interest_percentage_of_total,
          },
        })),
      },
      "Financing recommendations calculated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Enhanced calculator estimate error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to calculate mortgage estimates",
      "error",
      400
    );
  }
}

/**
 * POST /api/calculator/compare
 * Enhanced comparison with all three features side-by-side
 */
export async function compare(req: Request, res: Response) {
  try {
    const { product_ids, calculation_params } = req.body;
    const userResidenceCode = req.user?.residence_status_code || "national";
    // Get user_id from optionalAuthMiddleware
    const user_id = (req as any).user?.id || null;

    // Get language from global language extraction middleware
    const language = req.language?.code || "en";

    // Validate input
    if (!product_ids || !Array.isArray(product_ids)) {
      return generalResponse(
        res,
        null,
        "product_ids must be an array",
        "error",
        400
      );
    }

    if (product_ids.length < 2) {
      return generalResponse(
        res,
        null,
        "At least 2 product_ids are required for comparison",
        "error",
        400
      );
    }

    if (product_ids.length > 5) {
      return generalResponse(
        res,
        null,
        "Maximum 5 products allowed for comparison",
        "error",
        400
      );
    }

    if (!calculation_params) {
      return generalResponse(
        res,
        null,
        "calculation_params with financing_type_id is required",
        "error",
        400
      );
    }

    // Add language and user_id to calculation_params
    const enhancedCalculationParams = {
      ...calculation_params,
      user_id,
      language,
      residence_status_code: userResidenceCode,
    };

    // Get comparison data
    const comparisonProducts = await calculateDetailedComparison(
      enhancedCalculationParams,
      product_ids
    );

    // Save comparison session
    const session = await db.CalculatorSession.create({
      user_id: user_id,
      input_json: {
        ...enhancedCalculationParams,
        comparison_product_ids: product_ids,
      },
      output_json: {
        comparison_type: "product_comparison",
        products_compared: comparisonProducts.length,
        products: comparisonProducts,
      },
    });

    return generalResponse(
      res,
      {
        session_id: session.id,
        language: language,
        products_compared: comparisonProducts.length,
        products: comparisonProducts,
      },
      "Product comparison completed successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Calculator compare error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to compare mortgage products",
      "error",
      500
    );
  }
}

/**
 * POST /api/v1/financing/calculate-product
 * Calculate fees and details for a single product
 */
export async function calculateSingleProductController(
  req: Request,
  res: Response
) {
  try {
    const {
      lender_product_id,
      purchase_price,
      down_payment,
      country_id,
      city_id,
      employment_status_id,
      repayment_period,
      long_url,
    } = req.body;

    // Get user_id from optionalAuthMiddleware
    const user_id = (req as any).user?.id || null;

    // Get language from global language extraction middleware
    const language = req.language?.code || "en";

    const input = {
      purchase_price,
      down_payment,
      city_id,
      user_id,
      language,
      repayment_period: repayment_period || 20,
      financing_type_id: "", // Not needed for single product calculation
    };

    // Validate required fields
    if (!lender_product_id) {
      return generalResponse(
        res,
        null,
        "lender_product_id is required",
        "error",
        400
      );
    }

    if (!purchase_price || !down_payment) {
      return generalResponse(
        res,
        null,
        "purchase_price and down_payment are required",
        "error",
        400
      );
    }

    if (!country_id) {
      return generalResponse(res, null, "country_id is required", "error", 400);
    }

    if (!city_id) {
      return generalResponse(res, null, "city_id is required", "error", 400);
    }

    if (!employment_status_id) {
      return generalResponse(
        res,
        null,
        "employment_status_id is required",
        "error",
        400
      );
    }

    const result = await calculateSingleProduct(lender_product_id, input);

    if (!result) {
      return generalResponse(
        res,
        null,
        "Product not found or calculation failed",
        "error",
        404
      );
    }

    // 👉 Try to shorten if a long_url is provided. If it fails, just return null.
    let short_url: string | null = null;
    if (long_url && typeof long_url === "string") {
      short_url = await shortenUrl(long_url);
    }

    return generalResponse(
      res,
      {
        language: language,
        product: {
          // Basic info
          id: result.id,
          lender_id: result.lender_id,
          lender_name: result.lender_name,
          lender_logo: result.logo_asset_url ?? null,
          product_title: result.product_title,
          product_description: null,
          interest_rate: Number(result.interest_rate).toFixed(2),
          monthly_payment: result.monthly_payment,
          loan_amount: result.loan_amount,

          // FEATURE 1: Cash-at-Close
          cash_at_close: {
            down_payment: result.cash_at_close.down_payment,
            purchase_cost: result.cash_at_close.purchase_cost,
            total_cash_required_day_one:
              result.cash_at_close.total_cash_required_day_one,
            breakdown: result.fee_breakdown,
          },

          // FEES: Localized fee breakdown
          fees: result.fee_breakdown,

          // FEATURE 2: Debt Snapshot
          debt_snapshot: {
            loan_amount: result.debt_snapshot.loan_amount,
            nominal_rate: Number(
              result.debt_snapshot.nominal_rate ?? 0
            ).toFixed(2),
            amortisation_profile: result.debt_snapshot.amortisation_profile,
            monthly_payment: result.debt_snapshot.monthly_payment,
            total_interest_over_term:
              result.debt_snapshot.total_interest_over_term,
          },

          // FEATURE 3: Lifetime Cost
          lifetime_cost: {
            purchase_price: result.lifetime_cost.purchase_price,
            total_purchase_cost: result.lifetime_cost.total_purchase_cost,
            total_interest: result.lifetime_cost.total_interest,
            grand_total_paid: result.lifetime_cost.grand_total_paid,
            interest_percentage:
              result.lifetime_cost.interest_percentage_of_total,
          },
          short_url,
        },
      },
      "Product calculation completed successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Single product calculation error:", error);
    return generalResponse(
      res,
      null,
      "Failed to calculate product details",
      "error",
      500
    );
  }
}


export const getDocumentsByEmploymentStatusWithTranslationsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { employmentStatusId, financingTypeId } = req.params;
    const { language = "en" } = req.query;

    const result = await getDocumentsByEmploymentStatusWithTranslations(
      employmentStatusId,
      financingTypeId,
      language as string,
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Document requirements retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error(
      "Error in getDocumentsByEmploymentStatusWithTranslationsController:",
      error
    );

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to retrieve document requirements";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
