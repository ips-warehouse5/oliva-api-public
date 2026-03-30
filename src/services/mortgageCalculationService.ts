import { findAllProductFeeDefault } from "@/repositories/ProductFeeDefaultRepository";
import { db } from "../models";
import { findAllLocationFeeRule } from "@/repositories/LocationFeeRuleRepository";
import { formatFeesWithLocalization } from "@/helpers/feeLocalizationHelper";
import {
  findAllLenderProducts,
  findOneLenderProduct,
} from "@/repositories/LenderProductsRepository";
import { Op } from "sequelize";
import { findOneDownPaymentRule } from "@/repositories/DownPaymentRepository";
import { findOneCity } from "@/repositories/CitiesRepository";

export interface CalculationInput {
  purchase_price: number;
  down_payment?: number;
  location_code: string;
  financing_type_id: string;
  repayment_period?: number;
  user_id?: string;
  language?: string;
  city_id: string | null;
  residence_status_code?: string; // 'national' | 'resident' | 'non_resident'
  // property_count?: number; // Existing properties owned
}

// Helper function to map location_code to city_id
async function getCityIdFromLocationCode(
  locationCode: string
): Promise<string | null> {
  try {
    const city = await db.City.findOne({
      where: {
        name: {
          [Op.iLike]: locationCode.replace("_", " "),
        },
        is_active: true,
        deleted_at: null,
      },
    });
    return city ? city.id : null;
  } catch (error) {
    console.error("Error mapping location_code to city_id:", error);
    return null;
  }
}

export interface ProductRecommendation {
  id: string;
  lender_id: string;
  lender_name: string;
  logo_asset_url: string;
  product_title: string;
  interest_rate: number;
  monthly_payment: number;
  repayment_period: number;
  required_day_one: number;
  loan_amount: number;
  fee_breakdown: {
    [key: string]: { local: string; value: string; amount: number };
  };
  total_fees: number;
  cash_at_close: CashAtCloseBreakdown;
  debt_snapshot: DebtSnapshot;
  lifetime_cost: LifetimeCost;
  down_payment_info: {
    downPaymentAmount: number;
    downPaymentPercentage: number;
    minimumRequired: number;
    minimumPercentage: number;
    breakdown: {
      base_percentage: number;
      price_threshold_adjustment?: number;
      multiple_property_adjustment?: number;
      user_specified?: boolean;
    };
  };
}

export interface CashAtCloseBreakdown {
  down_payment: number;
  breakdown: { [key: string]: number };
  purchase_cost: number;
  total_cash_required_day_one: number;
}

export interface DebtSnapshot {
  loan_amount: number;
  nominal_rate: number;
  amortisation_profile: number;
  monthly_payment: number;
  total_interest_over_term: number;
}

export interface LifetimeCost {
  purchase_price: number;
  total_purchase_cost: number;
  amortisation_profile: number;
  total_interest: number;
  grand_total_paid: number;
  interest_percentage_of_total: number;
}

/**
 * ✅ NEW: Determine appropriate tenor for product
 * Uses user's preference if within product's range, otherwise uses product's default
 */
export function determineRepaymentPeriod(
  product: any,
  userPreferredYears?: number
): number {
  const DEFAULT_REPAYMENT_PERIOD = 40;

  // Convert user preference to months
  const userRepaymentPeriod = userPreferredYears
    ? userPreferredYears * 12
    : DEFAULT_REPAYMENT_PERIOD * 12;

  // If product has tenor constraints
  if (product.repayment_period_min && product.repayment_period_max) {
    const minMonths = product.repayment_period_min;
    const maxMonths = product.repayment_period_max;

    // Clamp user's preference within product's range
    if (userRepaymentPeriod < minMonths) return minMonths;
    if (userRepaymentPeriod > maxMonths) return maxMonths;
    return userRepaymentPeriod;
  }

  // If only max tenor exists
  if (product.repayment_period_max) {
    return Math.min(userRepaymentPeriod, product.repayment_period_max);
  }

  // If only min tenor exists
  if (product.repayment_period_min) {
    return Math.max(userRepaymentPeriod, product.repayment_period_min);
  }

  // No tenor constraints, use user preference or default
  return userRepaymentPeriod;
}

export async function calculateMinimumDownPayment(
  financing_type_id: string,
  productId: string,
  purchasePrice: number,
  residenceStatusCode: string,
  cityId: string
): Promise<{
  minimumDownPaymentAmount: number;
  minimumDownPaymentPercentage: number;
  breakdown: {
    base_percentage: number;
    price_threshold_adjustment: number;
    total_percentage: number;
  };
  rule_details: {
    price_threshold: number | null;
  };
}> {
  // Resolve country UUID from provided cityId
  const cityRecord = cityId
    ? await findOneCity({
        where: {
          id: cityId,
          deleted_at: null,
          is_active: true,
        },
        include: [
          {
            model: db.Country,
            as: "country",
            attributes: ["id", "iso_code"],
          },
        ],
      })
    : null;

  const countryId = cityRecord?.country?.id;
  const countryIsoCode = cityRecord?.country?.iso_code;

  const rule = await findOneDownPaymentRule({
    where: {
      financing_type_id: financing_type_id,
      country_id: countryId,
      residence_status_code: residenceStatusCode,
      is_active: true,
      // [Op.or]: [{ city_id: cityId }, { city_id: null }],
    },
    // order: [
    //   [
    //     db.sequelize.literal("CASE WHEN city_id IS NULL THEN 1 ELSE 0 END"),
    //     "ASC",
    //   ],
    // ],
  });

  if (!rule) {
    throw new Error(
      `No financing options available for this country (${
        countryIsoCode || "unknown"
      }) and residence status (${residenceStatusCode}). Please try a different location or contact support.`
    );
  }

  // Start with base percentage - convert to number
  let totalPercentage = Number(rule.base_percentage);
  let priceThresholdAdjustment = 0;

  // Apply price threshold adjustment ONLY
  if (
    rule.price_threshold &&
    rule.additional_percentage_over_threshold &&
    purchasePrice > Number(rule.price_threshold)
  ) {
    priceThresholdAdjustment = Number(
      rule.additional_percentage_over_threshold
    );
    totalPercentage += priceThresholdAdjustment;
  }

  // // STEP 2: Apply multiple property adjustment
  // if (
  //   rule.property_count_threshold &&
  //   rule.additional_percentage_for_multiple &&
  //   propertyCount >= rule.property_count_threshold
  // ) {
  //   multiplePropertyAdjustment = rule.additional_percentage_for_multiple;
  //   totalPercentage += multiplePropertyAdjustment;
  // }

  const minimumDownPaymentAmount = Math.ceil(
    (purchasePrice * totalPercentage) / 100
  );

  return {
    minimumDownPaymentAmount,
    minimumDownPaymentPercentage: totalPercentage,
    breakdown: {
      base_percentage: Number(rule.base_percentage),
      price_threshold_adjustment: priceThresholdAdjustment,
      total_percentage: totalPercentage,
    },
    rule_details: {
      price_threshold: rule.price_threshold
        ? Number(rule.price_threshold)
        : null,
    },
  };
}

export async function validateDownPayment(
  financing_type_id: string,
  productId: string,
  purchasePrice: number,
  userProvidedDownPayment: number,
  residenceStatusCode: string,
  cityId: string
): Promise<{
  isValid: boolean;
  minimumRequired: number;
  minimumPercentage: number;
  userProvidedPercentage: number;
  shortfall?: number;
  breakdown: any;
}> {
  const minimumInfo = await calculateMinimumDownPayment(
    financing_type_id,
    productId,
    purchasePrice,
    residenceStatusCode,
    cityId
  );

  const userProvidedPercentage =
    (userProvidedDownPayment / purchasePrice) * 100;
  const isValid =
    userProvidedDownPayment >= minimumInfo.minimumDownPaymentAmount;

  const result = {
    isValid,
    minimumRequired: minimumInfo.minimumDownPaymentAmount,
    minimumPercentage: minimumInfo.minimumDownPaymentPercentage,
    userProvidedPercentage: parseFloat(userProvidedPercentage.toFixed(2)),
    breakdown: minimumInfo.breakdown,
    shortfall: undefined as number | undefined,
  };

  if (!isValid) {
    result.shortfall =
      minimumInfo.minimumDownPaymentAmount - userProvidedDownPayment;
  }

  return result;
}

export function calculateMonthlyPayment(
  loanAmount: number,
  annualInterestRate: number,
  termMonths: number
): number {
  if (loanAmount <= 0) return 0;
  const monthlyRate = annualInterestRate / 100 / 12;
  const monthlyPayment =
    (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) /
    (Math.pow(1 + monthlyRate, termMonths) - 1);
  return Math.round(monthlyPayment);
}

/**
 * Calculate fees dynamically based on database configuration
 * Supports any location through location_fee_rules table
 */
export async function calculateFees(
  productId: string,
  purchasePrice: number,
  loanAmount: number,
  city_id: string | null,
  languageCode: string = "en"
): Promise<{
  [key: string]: { local: string; value: string; amount: number };
}> {
  const calculatedFees: { [key: string]: number } = {};

  const product = await findOneLenderProduct({
    where: { id: productId },
    include: [
      {
        model: db.FinancingTypes,
        as: "financing_type",
        attributes: ["id", "slug"],
      },
    ],
  });

  if (!product) {
    throw new Error(`Product ${productId} not found`);
  }

  const financingTypeId = product.financing_type_id;

  console.log(
    `Calculating fees for product ${productId}, ` +
      `financing type: ${product.financing_type?.slug || financingTypeId}, ` +
      `location: ${city_id}`
  );
  try {
    // Get global/default fees (apply everywhere)
    const globalFees = await findAllProductFeeDefault({
      where: { lender_product_id: productId },
      include: [
        {
          model: db.ProductFeeKind,
          as: "fee_kind",
        },
      ],
    });

    // Calculate global fees first
    for (const fee of globalFees) {
      const feeAmount = calculateFeeAmount(
        fee.calc_method,
        fee.amount_value,
        fee.formula_expr,
        purchasePrice,
        loanAmount
      );

      if (fee.fee_kind && fee.fee_kind.code) {
        calculatedFees[fee.fee_kind.code] = Math.round(feeAmount);
      }
    }
  } catch (error) {
    console.error("Error calculating global fees:", error);
  }

  // // Map location_code to city_id
  // const cityId = await getCityIdFromLocationCode(locationCode);

  if (!city_id) {
    console.warn(`Could not map location_code "${city_id}" to city_id`);
    return await formatFeesWithLocalization(calculatedFees, languageCode);
  }

  try {
    // Get location-specific fee overrides/additions
    const locationFees = await findAllLocationFeeRule({
      where: {
        lender_product_id: productId,
        city_id: city_id,
        is_active: true,
      },
      include: [
        {
          model: db.ProductFeeKind,
          as: "fee_kind",
        },
      ],
    });

    // Calculate and override with location-specific fees
    for (const rule of locationFees) {
      const feeAmount = calculateLocationFeeAmount(
        rule.calc_method,
        rule.percentage_rate,
        rule.fixed_amount,
        rule.formula_expr,
        purchasePrice,
        loanAmount
      );

      if (rule.fee_kind && rule.fee_kind.code) {
        // Location fees override global fees
        calculatedFees[rule.fee_kind.code] = Math.round(feeAmount);
      }
    }
  } catch (error) {
    console.error("Error calculating location fees:", error);
  }

  // Format fees with localization
  return await formatFeesWithLocalization(calculatedFees, languageCode);
}

/**
 * Calculate individual fee amount based on method
 */
function calculateFeeAmount(
  method: "flat" | "percent" | "formula",
  amountValue: number | null,
  formulaExpr: string | null,
  purchasePrice: number,
  loanAmount: number
): number {
  switch (method) {
    case "flat":
      return amountValue || 0;

    case "percent":
      // Default to purchase price, but can be customized via formula
      return purchasePrice * ((amountValue || 0) / 100);

    case "formula":
      return evaluateFormula(formulaExpr || "", {
        purchase_price: purchasePrice,
        loan_amount: loanAmount,
        amount_value: amountValue || 0,
      });

    default:
      return 0;
  }
}

/**
 * Calculate location-specific fee amount
 * Supports: flat, percent, formula (with both percentage and fixed components)
 */
function calculateLocationFeeAmount(
  method: "flat" | "percent" | "formula",
  percentageRate: number | null,
  fixedAmount: number | null,
  formulaExpr: string | null,
  purchasePrice: number,
  loanAmount: number
): number {
  switch (method) {
    case "flat":
      return fixedAmount || 0;

    case "percent":
      // Percentage of purchase price
      return purchasePrice * (percentageRate || 0);

    case "formula":
      // Support combined formula: (price * percentage) + fixed
      if (percentageRate && fixedAmount) {
        return purchasePrice * percentageRate + fixedAmount;
      }
      // Or custom formula expression
      return evaluateFormula(formulaExpr || "", {
        purchase_price: purchasePrice,
        loan_amount: loanAmount,
        percentage_rate: percentageRate || 0,
        fixed_amount: fixedAmount || 0,
      });

    default:
      return 0;
  }
}

/**
 * Evaluate formula expressions safely
 * Supports variables: purchase_price, loan_amount, percentage_rate, fixed_amount, amount_value
 */
export function evaluateFormula(
  formula: string,
  variables: { [key: string]: any }
): number {
  try {
    if (!formula || formula.trim() === "") return 0;

    let processedFormula = formula;
    Object.keys(variables).forEach((key) => {
      const regex = new RegExp(`\\b${key}\\b`, "g");
      processedFormula = processedFormula.replace(
        regex,
        String(variables[key])
      );
    });

    // eslint-disable-next-line no-eval
    const result = eval(processedFormula);
    return Math.round(result);
  } catch (error) {
    console.error("Formula evaluation error:", error, "Formula:", formula);
    return 0;
  }
}

export async function getLanguageId(languageCode: string): Promise<string> {
  try {
    const language = await db.Language.findOne({
      where: { code: languageCode, is_active: true },
    });
    return language?.id || "";
  } catch (error) {
    console.error("Error getting language ID:", error);
    return "";
  }
}

/**
 * Calculate Cash-at-Close dynamically from fee breakdown
 * No hardcoded location logic - all fees come from database
 */
// export function calculateCashAtClose(
//   purchasePrice: number,
//   downPayment: number,
//   loanAmount: number,
//   feeBreakdown: { [key: string]: number },
//   locationCode: string
// ): CashAtCloseBreakdown {
//   // All fees come from the feeBreakdown (database-driven)
//   // No hardcoded location-specific logic

//   const breakdown_details: { [key: string]: number } = {
//     "Down payment": Math.round(downPayment),
//   };

//   let purchaseCost = 0;

//   // Add all fees from breakdown to both breakdown_details and purchaseCost
//   Object.keys(feeBreakdown).forEach((feeName) => {
//     const feeAmount = Math.round(feeBreakdown[feeName]);
//     breakdown_details[feeName] = feeAmount;
//     purchaseCost += feeAmount;
//   });

//   const totalCashRequired = downPayment + purchaseCost;

//   breakdown_details["Purchase cost"] = Math.round(purchaseCost);
//   breakdown_details["Total cash required day one"] =
//     Math.round(totalCashRequired);

//   return {
//     down_payment: Math.round(downPayment),
//     breakdown_details: breakdown_details,
//     purchase_cost: Math.round(purchaseCost),
//     total_cash_required_day_one: Math.round(totalCashRequired),
//   };
// }

export function calculateDebtSnapshot(
  loanAmount: number,
  interestRate: number,
  termMonths: number
): DebtSnapshot {
  const monthlyPayment = calculateMonthlyPayment(
    loanAmount,
    interestRate,
    termMonths
  );
  const totalPayments = monthlyPayment * termMonths;
  const totalInterest = totalPayments - loanAmount;
  const termYears = Math.round(termMonths / 12);

  return {
    loan_amount: Math.round(loanAmount),
    nominal_rate: Number(interestRate.toFixed(2)),
    amortisation_profile: termYears,
    monthly_payment: Math.round(monthlyPayment),
    total_interest_over_term: Math.round(totalInterest),
  };
}

export function calculateLifetimeCost(
  purchasePrice: number,
  totalPurchaseCost: number,
  loanAmount: number,
  interestRate: number,
  termMonths: number
): LifetimeCost {
  const monthlyPayment = calculateMonthlyPayment(
    loanAmount,
    interestRate,
    termMonths
  );
  const totalMortgagePayments = monthlyPayment * termMonths;
  const totalInterest = totalMortgagePayments - loanAmount;
  const grandTotalPaid = totalPurchaseCost + totalMortgagePayments;
  const interestPercentage = (totalInterest / grandTotalPaid) * 100;
  const termYears = Math.round(termMonths / 12);

  return {
    purchase_price: Math.round(purchasePrice),
    total_purchase_cost: Math.round(totalPurchaseCost),
    amortisation_profile: termYears,
    total_interest: Math.round(totalInterest),
    grand_total_paid: Math.round(grandTotalPaid),
    interest_percentage_of_total: parseFloat(interestPercentage.toFixed(1)),
  };
}

// export async function calculateSingleProduct(
//   productId: string,
//   input: CalculationInput
// ): Promise<ProductRecommendation | null> {
//   try {
//     const product = await findOneLenderProduct({
//       where: { id: productId },
//       include: [
//         {
//           model: db.Lenders,
//           as: "lender",
//         },
//         {
//           model: db.FinancingTypes,
//           as: "financing_type",
//           include: [
//             {
//               model: db.FinancingTypeLang,
//               as: "translations",
//               where: { lang_id: await getLanguageId(input.language || "en") },
//               required: false,
//             },
//           ],
//         },
//       ],
//     });

//     if (!product || !product.is_active) {
//       return null;
//     }

//     // Calculate minimum down payment
//     const minimumDownPaymentInfo = await calculateMinimumDownPayment(
//       productId,
//       input.purchase_price,
//       input.country_iso_code,
//       input.residence_status_code,
//       input.city_id
//     );

//     let downPayment: number;
//     let downPaymentValidation;

//     if (input.down_payment) {
//       // Validate user-provided down payment
//       downPaymentValidation = await validateDownPayment(
//         productId,
//         input.purchase_price,
//         input.down_payment,
//         input.country_iso_code,
//         input.residence_status_code,
//         input.city_id
//       );

//       if (!downPaymentValidation.isValid) {
//         throw new Error(
//           `Down payment of ${formatCurrency(input.down_payment)} (${
//             downPaymentValidation.userProvidedPercentage
//           }%) ` +
//             `is below the minimum required ${formatCurrency(
//               downPaymentValidation.minimumRequired
//             )} ` +
//             `(${downPaymentValidation.minimumPercentage}%). ` +
//             `Shortfall: ${formatCurrency(downPaymentValidation.shortfall!)}. ` +
//             `Breakdown: Base ${downPaymentValidation.breakdown.base_percentage}%` +
//             (downPaymentValidation.breakdown.price_threshold_adjustment > 0
//               ? ` + ${downPaymentValidation.breakdown.price_threshold_adjustment}% (price threshold exceeded)`
//               : "")
//         );
//       }

//       downPayment = input.down_payment;
//     } else {
//       // Use calculated minimum
//       downPayment = minimumDownPaymentInfo.minimumDownPaymentAmount;
//     }

//     if (downPayment >= input.purchase_price) {
//       throw new Error("down_payment must be less than purchase_price");
//     }

//     const loanAmount = input.purchase_price - downPayment;
//     const interestRate = product.headline_range_min_pct || 0;
//     const termMonths = determineRepaymentPeriod(
//       product,
//       input.repayment_period
//     );
//     const monthlyPayment = calculateMonthlyPayment(
//       loanAmount,
//       interestRate,
//       termMonths
//     );

//     const feeBreakdown = await calculateFees(
//       productId,
//       input.purchase_price,
//       loanAmount,
//       input.location_code
//     );

//     const totalFees = Object.values(feeBreakdown).reduce(
//       (sum, fee) => sum + fee,
//       0
//     );

//     const cashAtClose = calculateCashAtClose(
//       input.purchase_price,
//       downPayment,
//       loanAmount,
//       feeBreakdown,
//       input.location_code
//     );

//     const debtSnapshot = calculateDebtSnapshot(
//       loanAmount,
//       interestRate,
//       termMonths
//     );

//     const lifetimeCost = calculateLifetimeCost(
//       input.purchase_price,
//       cashAtClose.total_cash_required_day_one,
//       loanAmount,
//       interestRate,
//       termMonths
//     );

//     return {
//       id: product.id,
//       lender_name: product.lender?.name || "Unknown Lender",
//       product_title:
//         product.financing_type?.translations?.[0]?.title || "Mortgage Product",
//       interest_rate: interestRate,
//       monthly_payment: monthlyPayment,
//       repayment_period: termMonths,
//       required_day_one: cashAtClose.total_cash_required_day_one,
//       loan_amount: loanAmount,
//       fee_breakdown: feeBreakdown,
//       total_fees: totalFees,
//       cash_at_close: cashAtClose,
//       debt_snapshot: debtSnapshot,
//       lifetime_cost: lifetimeCost,
//       down_payment_info: {
//         downPaymentAmount: downPayment,
//         downPaymentPercentage: (downPayment / input.purchase_price) * 100,
//         minimumRequired: minimumDownPaymentInfo.minimumDownPaymentAmount,
//         minimumPercentage: minimumDownPaymentInfo.minimumDownPaymentPercentage,
//         breakdown: minimumDownPaymentInfo.breakdown,
//       },
//     };
//   } catch (error) {
//     console.error(`Error calculating product ${productId}:`, error);
//     throw error;
//   }
// }

export function calculateCashAtClose(
  purchasePrice: number,
  downPayment: number,
  loanAmount: number,
  feeBreakdown: any,
  locationCode: string
): CashAtCloseBreakdown {
  // ✅ Start with down payment
  const breakdown_details: { [key: string]: number } = {
    "Down payment": Math.round(downPayment),
  };

  // ✅ Add EVERY fee from feeBreakdown
  let totalFees = 0;
  Object.keys(feeBreakdown).forEach((feeName) => {
    const feeAmount = Math.round(feeBreakdown[feeName]);
    breakdown_details[feeName] = feeAmount;
    totalFees += feeAmount;
  });

  // ✅ Calculate totals
  const purchaseCost = totalFees; // Sum of all fees
  const totalCashRequired = downPayment + purchaseCost;

  // ✅ Add summary lines
  breakdown_details["Purchase cost"] = Math.round(purchaseCost);
  breakdown_details["Total cash required day one"] =
    Math.round(totalCashRequired);

  return {
    down_payment: Math.round(downPayment),
    breakdown: breakdown_details, // ✅ NOW INCLUDES ALL FEES
    purchase_cost: Math.round(purchaseCost),
    total_cash_required_day_one: Math.round(totalCashRequired),
  };
}

/**
 * ✅ Enhanced single product calculation with proper fee breakdown
 */
export async function calculateSingleProduct(
  productId: string,
  input: any
): Promise<ProductRecommendation | null> {
  try {
    const product = await findOneLenderProduct({
      where: { id: productId },
      include: [
        {
          model: db.Lenders,
          as: "lender",
        },
        {
          model: db.FinancingTypes,
          as: "financing_type",
          include: [
            {
              model: db.FinancingTypeLang,
              as: "translations",
              where: { lang_id: await getLanguageId(input.language || "en") },
              required: false,
            },
          ],
        },
      ],
    });

    if (!product || !product.is_active) {
      return null;
    }

    // Calculate minimum down payment
    const minimumDownPaymentInfo = await calculateMinimumDownPayment(
      input.financing_type_id,
      productId,
      input.purchase_price,
      input.residence_status_code,
      input.city_id
      // input.property_count
    );

    let downPayment: number;
    let downPaymentValidation;

    if (input.down_payment) {
      // Validate user-provided down payment
      downPaymentValidation = await validateDownPayment(
        input.financing_type_id,
        productId,
        input.purchase_price,
        input.down_payment,
        input.residence_status_code,
        input.city_id
        // input.property_count
      );

      if (!downPaymentValidation.isValid) {
        throw new Error(
          `Down payment of ${formatCurrency(input.down_payment)} (${
            downPaymentValidation.userProvidedPercentage
          }%) ` +
            `is below the minimum required ${formatCurrency(
              downPaymentValidation.minimumRequired
            )} ` +
            `(${downPaymentValidation.minimumPercentage}%). ` +
            `Shortfall: ${formatCurrency(downPaymentValidation.shortfall!)}. ` +
            `Breakdown: Base ${downPaymentValidation.breakdown.base_percentage}%` +
            (downPaymentValidation.breakdown.price_threshold_adjustment > 0
              ? ` + ${downPaymentValidation.breakdown.price_threshold_adjustment}% (price threshold)`
              : "") +
            (downPaymentValidation.breakdown.multiple_property_adjustment > 0
              ? ` + ${downPaymentValidation.breakdown.multiple_property_adjustment}% (multiple properties)`
              : "")
        );
      }

      downPayment = input.down_payment;
    } else {
      // Use calculated minimum
      downPayment = minimumDownPaymentInfo.minimumDownPaymentAmount;
    }

    if (downPayment >= input.purchase_price) {
      throw new Error("down_payment must be less than purchase_price");
    }

    // Calculate loan parameters
    const loanAmount = input.purchase_price - downPayment;
    const interestRate = Number(product.headline_range_min_pct) || 0;
    const termMonths = determineRepaymentPeriod(
      product,
      input.repayment_period
    );
    const monthlyPayment = calculateMonthlyPayment(
      loanAmount,
      interestRate,
      termMonths
    );

    // Calculate ALL fees (this is the key fix!)
    const feeBreakdown = await calculateFees(
      productId,
      input.purchase_price,
      loanAmount,
      input.city_id,
      input.language || "en"
    );

    const totalFees = Object.values(feeBreakdown).reduce(
      (sum, fee) => sum + fee.amount,
      0
    );

    console.log(
      `Complete fee breakdown for product ${productId}:`,
      feeBreakdown
    );
    console.log(` Total fees: ${formatCurrency(totalFees)}`);

    // Calculate cash-at-close with COMPLETE fee breakdown
    const cashAtClose = calculateCashAtClose(
      input.purchase_price,
      downPayment,
      loanAmount,
      feeBreakdown, //  Now includes ALL fees
      input.location_code
    );

    console.log(` Cash-at-close breakdown:`, cashAtClose.breakdown);

    // Step 5: Calculate debt snapshot
    const debtSnapshot = calculateDebtSnapshot(
      loanAmount,
      interestRate,
      termMonths
    );

    //  Step 6: Calculate lifetime cost
    const lifetimeCost = calculateLifetimeCost(
      input.purchase_price,
      cashAtClose.total_cash_required_day_one,
      loanAmount,
      interestRate,
      termMonths
    );

    console.log("minimumDownPaymentInfo", calculateCashAtClose);
    return {
      id: product.id,
      lender_id: product.lender?.id,
      lender_name: product.lender?.name || "Unknown Lender",
      logo_asset_url: product.lender?.logo_asset_url || "",
      product_title: "Mortgage Product",
      interest_rate: Number(interestRate),
      monthly_payment: monthlyPayment,
      repayment_period: termMonths,
      required_day_one: cashAtClose.total_cash_required_day_one,
      loan_amount: loanAmount,
      fee_breakdown: feeBreakdown, //  Complete breakdown
      total_fees: totalFees,
      cash_at_close: cashAtClose, //  Now includes all fees in breakdown_details
      debt_snapshot: debtSnapshot,
      lifetime_cost: lifetimeCost,
      down_payment_info: {
        downPaymentAmount: downPayment,
        downPaymentPercentage: (downPayment / input.purchase_price) * 100,
        minimumRequired: minimumDownPaymentInfo.minimumDownPaymentAmount,
        minimumPercentage: minimumDownPaymentInfo.minimumDownPaymentPercentage,
        breakdown: minimumDownPaymentInfo.breakdown,
      },
    };
  } catch (error) {
    console.error(`❌ Error calculating product ${productId}:`, error);
    throw error;
  }
}

export async function calculateRecommendations(
  input: CalculationInput,
  limit: number = 4
): Promise<ProductRecommendation[]> {
  // Get active products
  const products = await findAllLenderProducts({
    where: { is_active: true, financing_type_id: input.financing_type_id },
    include: [
      {
        model: db.Lenders,
        as: "lender",
        attributes: ["id", "name", "logo_asset_url"],
      },
      {
        model: db.FinancingTypes, // ✅ Changed
        as: "financing_type",
        include: [
          {
            model: db.FinancingTypeLang,
            as: "translations",
          },
        ],
      },
    ],
    limit: limit,
    order: [["headline_range_min_pct", "ASC"]], // Sort by best rates first
  });
  console.log("Products found: ", JSON.stringify(products));

  const recommendations: ProductRecommendation[] = [];
  for (const product of products) {
    const calculation = await calculateSingleProduct(product.id, input);
    if (calculation) {
      recommendations.push(calculation);
    }
  }
  // Sort by total cash required (lowest first)
  return recommendations.sort(
    (a, b) => a.required_day_one - b.required_day_one
  );
}

export async function calculateComplete(input: any) {
  try {
    const recommendations = await calculateRecommendations(input);

    if (recommendations.length === 0) {
      throw new Error(
        "No financing products available for the selected criteria. Please adjust your search parameters or contact support."
      );
    }

    const session = await db.CalculatorSession.create({
      user_id: input.user_id || null,
      input_json: {
        purchase_price: input.purchase_price,
        down_payment: input.down_payment,
        location_code: input.city_id,
        language: input.language || "en",
      },
      output_json: {
        recommendations_count: recommendations.length,
        best_rate: recommendations[0].interest_rate,
        lowest_cash_required: recommendations[0].required_day_one,
        calculations: recommendations.map((r) => ({
          id: r.id,
          lender_name: r.lender_name,
          interest_rate: r.interest_rate,
          monthly_payment: r.monthly_payment,
          required_day_one: r.required_day_one,
          cash_at_close: r.cash_at_close,
          debt_snapshot: r.debt_snapshot,
          lifetime_cost: r.lifetime_cost,
        })),
      },
    });

    if (input.user_id) {
      const fiReco = await db.FinancingRecommendation.create({
        user_id: input.user_id,
        session_id: session.id,
      });

      for (let i = 0; i < recommendations.length; i++) {
        const rec = recommendations[i];
        await db.FinancingRecoItem.create({
          reco_id: fiReco.id,
          lender_product_id: rec.id,
          required_cash_day_one: rec.required_day_one,
          est_monthly_payment: rec.monthly_payment,
          initial_rate_pct: rec.interest_rate,
          payload_json: {
            fee_breakdown: rec.fee_breakdown,
            loan_amount: rec.loan_amount,
            total_fees: rec.total_fees,
            cash_at_close: rec.cash_at_close,
            debt_snapshot: rec.debt_snapshot,
            lifetime_cost: rec.lifetime_cost,
          },
        });
      }
    }

    return {
      session_id: session.id,
      available_finance: recommendations.length,
      recommendations: recommendations,
      summary: {
        best_interest_rate: recommendations[0].interest_rate,
        lowest_monthly_payment: Math.min(
          ...recommendations.map((r) => r.monthly_payment)
        ),
        lowest_cash_required: recommendations[0].required_day_one,
        lowest_lifetime_cost: Math.min(
          ...recommendations.map((r) => r.lifetime_cost.grand_total_paid)
        ),
      },
    };
  } catch (error) {
    console.error("Calculation error:", error);
    throw error;
  }
}

// export async function calculateDetailedComparison(
//   input: CalculationInput,
//   productIds: string[]
// ): Promise<{
//   input_params: CalculationInput;
//   comparison_summary: any;
//   products: ProductRecommendation[];
//   side_by_side_comparison: any;
// }> {
//   const products: ProductRecommendation[] = [];

//   for (const productId of productIds) {
//     const calculation = await calculateSingleProduct(productId, input);
//     if (calculation) {
//       products.push(calculation);
//     }
//   }

//   if (products.length === 0) {
//     throw new Error("No valid products found for comparison");
//   }

//   // Build side-by-side comparison dynamically from fee breakdowns
//   const allFeeNames = new Set<string>();
//   products.forEach((p) => {
//     Object.keys(p.fee_breakdown).forEach((feeName) => allFeeNames.add(feeName));
//   });

//   const cashAtCloseComparison: any = {
//     down_payment: products.map((p) => p.cash_at_close.down_payment),
//   };

//   // Add all fee types dynamically
//   allFeeNames.forEach((feeName) => {
//     cashAtCloseComparison[feeName] = products.map(
//       (p) => p.cash_at_close.breakdown_details[feeName] || 0
//     );
//   });

//   cashAtCloseComparison.purchase_cost = products.map(
//     (p) => p.cash_at_close.purchase_cost
//   );
//   cashAtCloseComparison.total_cash_required_day_one = products.map(
//     (p) => p.cash_at_close.total_cash_required_day_one
//   );

//   const sideByComparison = {
//     cash_at_close: cashAtCloseComparison,
//     debt_snapshot: {
//       loan_amount: products.map((p) => p.debt_snapshot.loan_amount),
//       nominal_rate: products.map((p) => p.debt_snapshot.nominal_rate),
//       amortisation_profile: products.map(
//         (p) => p.debt_snapshot.amortisation_profile
//       ),
//       monthly_payment: products.map((p) => p.debt_snapshot.monthly_payment),
//       total_interest_over_term: products.map(
//         (p) => p.debt_snapshot.total_interest_over_term
//       ),
//     },
//     lifetime_shot: {
//       purchase_price: products.map((p) => p.lifetime_cost.purchase_price),
//       total_purchase_cost: products.map(
//         (p) => p.lifetime_cost.total_purchase_cost
//       ),
//       amortisation_profile: products.map(
//         (p) => p.lifetime_cost.amortisation_profile
//       ),
//       total_interest: products.map((p) => p.lifetime_cost.total_interest),
//       grand_total_paid: products.map((p) => p.lifetime_cost.grand_total_paid),
//     },
//   };

//   const comparisonSummary = {
//     products_compared: products.length,
//     best_interest_rate: Math.min(...products.map((p) => p.interest_rate)),
//     best_monthly_payment: Math.min(...products.map((p) => p.monthly_payment)),
//     best_cash_required: Math.min(...products.map((p) => p.required_day_one)),
//     best_lifetime_cost: Math.min(
//       ...products.map((p) => p.lifetime_cost.grand_total_paid)
//     ),
//     savings_range: {
//       monthly_payment:
//         Math.max(...products.map((p) => p.monthly_payment)) -
//         Math.min(...products.map((p) => p.monthly_payment)),
//       cash_required:
//         Math.max(...products.map((p) => p.required_day_one)) -
//         Math.min(...products.map((p) => p.required_day_one)),
//       lifetime_cost:
//         Math.max(...products.map((p) => p.lifetime_cost.grand_total_paid)) -
//         Math.min(...products.map((p) => p.lifetime_cost.grand_total_paid)),
//     },
//   };

//   return {
//     input_params: input,
//     comparison_summary: comparisonSummary,
//     products: products,
//     side_by_side_comparison: sideByComparison,
//   };
// }

export async function calculateDetailedComparison(
  input: CalculationInput,
  productIds: string[]
): Promise<ProductRecommendation[]> {
  // ✅ Enforce maximum 5 products
  if (productIds.length > 5) {
    throw new Error("Maximum 5 products allowed for comparison");
  }

  if (productIds.length < 2) {
    throw new Error("At least 2 products required for comparison");
  }

  const products: ProductRecommendation[] = [];

  for (const productId of productIds) {
    const calculation = await calculateSingleProduct(productId, input);
    if (calculation) {
      products.push(calculation);
    }
  }

  if (products.length === 0) {
    throw new Error("No valid products found for comparison");
  }

  // ✅ Return simple array of product objects
  return products;
}

export function formatCurrency(
  amount: number,
  currency: string = "AED"
): string {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateTotalInterest(
  loanAmount: number,
  monthlyPayment: number,
  termMonths: number
): number {
  const totalPayments = monthlyPayment * termMonths;
  return totalPayments - loanAmount;
}
