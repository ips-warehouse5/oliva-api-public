import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import {
  calculateComplete,
  calculateDetailedComparison,
  CalculationInput,
  calculateSingleProduct,
} from "../services/mortgageCalculationService";
import { db } from "../models";

export const calculateMortgage = async (req: Request, res: Response) => {
  try {
    const {
      purchase_price,
      down_payment,
      city_id,
      user_id,
      financing_type_id,
      residence_status_code,
    } = req.body;

    const language = req.language?.code || "en";

    const result = await calculateComplete({
      purchase_price,
      down_payment,
      city_id,
      user_id,
      language,
      financing_type_id,
      residence_status_code,
    });

    return generalResponse(
      res,
      result,
      "Mortgage calculation completed successfully",
      "success",
      200
    );
  } catch (error) {
    console.error("Error during mortgage calculation:", error);
    return generalResponse(
      res,
      null,
      "Failed to complete mortgage calculation",
      "error",
      500
    );
  }
};

export interface ExtendedCalculationInput extends CalculationInput {
  employment_status?: string;
  monthly_income?: number;
  financing_required?: number;
  investment_available?: number;
  repayment_period?: number;
  financing_type_id: string;
  residence_status_code?: string;
  city_id: string;
}

/**
 * POST /api/calculator/estimate
 * Main calculation endpoint - returns all features: recommendations, cash-at-close, debt snapshot, lifetime cost
 */
export async function estimate(req: Request, res: Response) {
  try {
    const input: ExtendedCalculationInput = {
      purchase_price: req.body.purchase_price,
      down_payment: req.body.down_payment,
      location_code: req.body.location_code,
      city_id: req.body.city_id || "dubai",
      user_id: req.body.user_id || req.user?.id,
      language: req.body.language || "en",
      employment_status: req.body.employment_status,
      monthly_income: req.body.monthly_income,
      financing_required: req.body.financing_required,
      investment_available: req.body.investment_available,
      repayment_period: req.body.repayment_period || 20,
      financing_type_id: req.body.financing_type_id,
      residence_status_code: req.body.residence_status_code,
    };

    // Validate required fields
    if (!input.purchase_price || !input.down_payment) {
      return res.status(400).json({
        success: false,
        error: "purchase_price and down_payment are required",
      });
    }

    // Calculate enhanced recommendations with all three features
    const result = await calculateComplete(input);

    res.json({
      success: true,
      data: {
        session_id: result.session_id,
        input_params: input,
        summary: {
          total_recommendations: result.available_finance,
          best_interest_rate: result.summary.best_interest_rate,
          lowest_monthly_payment: result.summary.lowest_monthly_payment,
          lowest_cash_required: result.summary.lowest_cash_required,
          lowest_lifetime_cost: result.summary.lowest_lifetime_cost,
          potential_savings: {
            monthly_payment:
              result.recommendations.length > 1
                ? Math.max(
                    ...result.recommendations.map((r) => r.monthly_payment)
                  ) -
                  Math.min(
                    ...result.recommendations.map((r) => r.monthly_payment)
                  )
                : 0,
            cash_required:
              result.recommendations.length > 1
                ? Math.max(
                    ...result.recommendations.map((r) => r.required_day_one)
                  ) -
                  Math.min(
                    ...result.recommendations.map((r) => r.required_day_one)
                  )
                : 0,
            lifetime_cost:
              result.recommendations.length > 1
                ? Math.max(
                    ...result.recommendations.map(
                      (r) => r.lifetime_cost.grand_total_paid
                    )
                  ) -
                  Math.min(
                    ...result.recommendations.map(
                      (r) => r.lifetime_cost.grand_total_paid
                    )
                  )
                : 0,
          },
        },
        recommendations: result.recommendations.map((rec) => ({
          // Basic info
          id: rec.id,
          lender_name: rec.lender_name,
          product_title: rec.product_title,
          interest_rate: rec.interest_rate,
          monthly_payment: rec.monthly_payment,
          loan_amount: rec.loan_amount,

          // FEATURE 1: Cash-at-Close
          cash_at_close: {
            down_payment: rec.cash_at_close.down_payment,
            purchase_cost: rec.cash_at_close.purchase_cost,
            total_cash_required_day_one:
              rec.cash_at_close.total_cash_required_day_one,
            breakdown: rec.cash_at_close.breakdown,
          },

          // FEATURE 2: Debt Snapshot
          debt_snapshot: {
            loan_amount: rec.debt_snapshot.loan_amount,
            nominal_rate: rec.debt_snapshot.nominal_rate,
            amortisation_profile: rec.debt_snapshot.amortisation_profile,
            monthly_payment: rec.debt_snapshot.monthly_payment,
            total_interest_over_term:
              rec.debt_snapshot.total_interest_over_term,
          },

          // FEATURE 3: Lifetime Cost
          lifetime_cost: {
            purchase_price: rec.lifetime_cost.purchase_price,
            total_purchase_cost: rec.lifetime_cost.total_purchase_cost,
            amortisation_profile: rec.lifetime_cost.amortisation_profile,
            total_interest: rec.lifetime_cost.total_interest,
            grand_total_paid: rec.lifetime_cost.grand_total_paid,
            interest_percentage: rec.lifetime_cost.interest_percentage_of_total,
          },
        })),
      },
    });
  } catch (error) {
    console.error("Enhanced calculator estimate error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to calculate mortgage estimates",
      details: error.message,
    });
  }
}

/**
 * POST /api/calculator/compare
 * Enhanced comparison with all three features side-by-side
 */
export async function compare(req: Request, res: Response) {
  try {
    const { product_ids, calculation_params } = req.body;

    // Validate input
    if (!product_ids || !Array.isArray(product_ids)) {
      return res.status(400).json({
        success: false,
        error: "product_ids must be an array",
      });
    }

    if (product_ids.length < 2) {
      return res.status(400).json({
        success: false,
        error: "At least 2 product_ids are required for comparison",
      });
    }

    if (product_ids.length > 5) {
      return res.status(400).json({
        success: false,
        error: "Maximum 5 products allowed for comparison",
      });
    }

    if (!calculation_params) {
      return res.status(400).json({
        success: false,
        error: "calculation_params with financing_type_id is required",
      });
    }

    // Get comparison data
    const comparisonProducts = await calculateDetailedComparison(
      calculation_params,
      product_ids
    );

    // Save comparison session
    const session = await db.CalculatorSession.create({
      user_id: calculation_params.user_id || null,
      input_json: {
        ...calculation_params,
        comparison_product_ids: product_ids,
      },
      output_json: {
        comparison_type: "product_comparison",
        products_compared: comparisonProducts.length,
        products: comparisonProducts,
      },
    });

    res.json({
      success: true,
      data: {
        session_id: session.id,
        products_compared: comparisonProducts.length,
        input_params: calculation_params,
        products: comparisonProducts,
      },
    });
  } catch (error) {
    console.error("Calculator compare error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to compare mortgage products",
      details: error.message,
    });
  }
}

/**
 * GET /api/calculator/cash-at-close/:product_id
 * Get detailed cash-at-close breakdown for a specific product
 */
export async function getCashAtCloseBreakdown(req: Request, res: Response) {
  try {
    const { product_id } = req.params;
    const {
      purchase_price,
      down_payment,
      location_code,
      financing_type_id,
      city_id,
      residence_status_code,
    } = req.query;

    if (!purchase_price || !down_payment) {
      return res.status(400).json({
        success: false,
        error: "purchase_price and down_payment are required",
      });
    }

    const input: CalculationInput = {
      purchase_price: parseFloat(purchase_price as string),
      location_code: location_code as string,
      down_payment: parseFloat(down_payment as string),
      city_id: city_id as string,
      financing_type_id: financing_type_id as string,
      residence_status_code: residence_status_code as string,
    };

    const productCalculation = await calculateSingleProduct(product_id, input);

    if (!productCalculation) {
      return res.status(404).json({
        success: false,
        error: "Product not found or inactive",
      });
    }

    res.json({
      success: true,
      data: {
        product_id,
        product_name: productCalculation.lender_name,
        input_params: input,
        cash_at_close: productCalculation.cash_at_close,

        // Additional context
        loan_details: {
          loan_amount: productCalculation.loan_amount,
          interest_rate: productCalculation.interest_rate,
          monthly_payment: productCalculation.monthly_payment,
        },
      },
    });
  } catch (error) {
    console.error("Cash-at-close breakdown error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to calculate cash-at-close breakdown",
    });
  }
}

/**
 * GET /api/calculator/debt-snapshot/:product_id
 * Get debt snapshot for a specific product
 */
export async function getDebtSnapshot(req: Request, res: Response) {
  try {
    const { product_id } = req.params;
    const {
      purchase_price,
      down_payment,
      location_code,
      financing_type_id,
      city_id,
      residence_status_code,
    } = req.query;

    if (!purchase_price || !down_payment) {
      return res.status(400).json({
        success: false,
        error: "purchase_price and down_payment are required",
      });
    }

    const input: CalculationInput = {
      purchase_price: Number(purchase_price as any),
      down_payment: Number(down_payment as any),
      city_id: city_id as string,
      location_code: location_code as string,
      financing_type_id: financing_type_id as string,
      residence_status_code: residence_status_code as string,
    };

    const productCalculation = await calculateSingleProduct(product_id, input);

    if (!productCalculation) {
      return res.status(404).json({
        success: false,
        error: "Product not found or inactive",
      });
    }

    res.json({
      success: true,
      data: {
        product_id,
        product_name: productCalculation.lender_name,
        input_params: input,
        debt_snapshot: productCalculation.debt_snapshot,

        // Additional amortization schedule preview
        payment_breakdown: {
          principal_portion: Math.round(
            productCalculation.loan_amount /
              productCalculation.debt_snapshot.amortisation_profile /
              12
          ),
          interest_portion:
            productCalculation.debt_snapshot.monthly_payment -
            Math.round(
              productCalculation.loan_amount /
                productCalculation.debt_snapshot.amortisation_profile /
                12
            ),
          total_monthly: productCalculation.debt_snapshot.monthly_payment,
        },
      },
    });
  } catch (error) {
    console.error("Debt snapshot error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to calculate debt snapshot",
    });
  }
}

/**
 * GET /api/calculator/lifetime-cost/:product_id
 * Get lifetime cost analysis for a specific product
 */
export async function getLifetimeCost(req: Request, res: Response) {
  try {
    const { product_id } = req.params;
    const {
      purchase_price,
      down_payment,
      location_code,
      financing_type_id,
      city_id,
      residence_status_code,
    } = req.query;

    if (!purchase_price || !down_payment) {
      return res.status(400).json({
        success: false,
        error: "purchase_price and down_payment are required",
      });
    }

    const input: CalculationInput = {
      purchase_price: Number(purchase_price as any),
      down_payment: Number(down_payment as any),
      city_id: city_id as string,
      location_code: location_code as string,
      financing_type_id: financing_type_id as string,
      residence_status_code: residence_status_code as string,
    };

    const productCalculation = await calculateSingleProduct(product_id, input);

    if (!productCalculation) {
      return res.status(404).json({
        success: false,
        error: "Product not found or inactive",
      });
    }

    res.json({
      success: true,
      data: {
        product_id,
        product_name: productCalculation.lender_name,
        input_params: input,
        lifetime_cost: productCalculation.lifetime_cost,

        // Cost breakdown visualization data
        cost_breakdown: {
          initial_property_cost:
            productCalculation.lifetime_cost.purchase_price,
          total_interest_paid: productCalculation.lifetime_cost.total_interest,
          total_fees_paid:
            productCalculation.lifetime_cost.total_purchase_cost -
            productCalculation.lifetime_cost.purchase_price,
          final_total: productCalculation.lifetime_cost.grand_total_paid,
        },

        // Yearly averages
        yearly_averages: {
          interest_per_year: Math.round(
            productCalculation.lifetime_cost.total_interest /
              productCalculation.lifetime_cost.amortisation_profile
          ),
          total_cost_per_year: Math.round(
            productCalculation.lifetime_cost.grand_total_paid /
              productCalculation.lifetime_cost.amortisation_profile
          ),
        },
      },
    });
  } catch (error) {
    console.error("Lifetime cost error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to calculate lifetime cost",
    });
  }
}

/**
 * POST /api/calculator/scenario-analysis
 * Compare different down payment scenarios for same product
 */
export async function scenarioAnalysis(req: Request, res: Response) {
  try {
    const {
      product_id,
      purchase_price,
      down_payment_scenarios, // [100000, 150000, 200000]
      city_id,
      financing_type_id,
      residence_status_code,
    } = req.body;

    if (
      !product_id ||
      !purchase_price ||
      !down_payment_scenarios ||
      down_payment_scenarios.length < 2
    ) {
      return res.status(400).json({
        success: false,
        error:
          "product_id, purchase_price, and at least 2 down_payment_scenarios are required",
      });
    }

    const scenarios = [];

    for (const downPayment of down_payment_scenarios) {
      const input: CalculationInput = {
        purchase_price,
        down_payment: downPayment,
        location_code: city_id, 
        financing_type_id,
        city_id,
        residence_status_code,
      };

      const calculation = await calculateSingleProduct(product_id, input);
      if (calculation) {
        scenarios.push({
          down_payment: downPayment,
          down_payment_percentage: Math.round(
            (downPayment / purchase_price) * 100
          ),
          cash_at_close: calculation.cash_at_close,
          debt_snapshot: calculation.debt_snapshot,
          lifetime_cost: calculation.lifetime_cost,
        });
      }
    }

    res.json({
      success: true,
      data: {
        product_id,
        purchase_price,
        city_id,
        scenarios,
        comparison: {
          cash_required_range: [
            Math.min(
              ...scenarios.map(
                (s) => s.cash_at_close.total_cash_required_day_one
              )
            ),
            Math.max(
              ...scenarios.map(
                (s) => s.cash_at_close.total_cash_required_day_one
              )
            ),
          ],
          monthly_payment_range: [
            Math.min(...scenarios.map((s) => s.debt_snapshot.monthly_payment)),
            Math.max(...scenarios.map((s) => s.debt_snapshot.monthly_payment)),
          ],
          lifetime_cost_range: [
            Math.min(...scenarios.map((s) => s.lifetime_cost.grand_total_paid)),
            Math.max(...scenarios.map((s) => s.lifetime_cost.grand_total_paid)),
          ],
        },
      },
    });
  } catch (error) {
    console.error("Scenario analysis error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to perform scenario analysis",
    });
  }
}
