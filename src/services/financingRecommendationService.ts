import { findAllLenderProductsWithTranslations } from "../repositories/LenderProductsRepository";
import { findOneProfile } from "../repositories/ProfileRepository";

interface RecommendationRequest {
  market: string;
  residency: "res" | "nonres";
  employment: "employed" | "self" | "company";
  purchase_price: number;
  down_payment: number;
  tenor_years: number;
  monthly_limit?: number;
  ltv_cap?: number;
  listing_id?: string;
  user_id?: string; // From auth (optional)
}

interface ProductRecommendation {
  product: any;
  score: number;
  rank: number;
  reasons: {
    affordability: number;
    suitability: number;
    fees: number;
    popularity: number;
  };
  estimated_monthly_payment: number;
  loan_amount: number;
  ltv_ratio: number;
  total_interest: number;
  processing_fee_amount: number;
}

interface RecommendationResponse {
  recommendations: ProductRecommendation[];
  request_summary: {
    loan_amount: number;
    ltv_ratio: number;
    estimated_monthly_range: {
      min: number;
      max: number;
    };
  };
  filters_applied: {
    market: string;
    residency: string;
    employment: string;
    tenor_years: number;
    monthly_limit?: number;
    ltv_cap?: number;
  };
  user_profile_used: boolean;
}

export const getFinancingRecommendationsService = async (
  request: RecommendationRequest,
  languageOptions: { lang: string } = { lang: "en" }
): Promise<RecommendationResponse> => {
  try {
    const {
      market,
      residency,
      employment,
      purchase_price,
      down_payment,
      tenor_years,
      monthly_limit,
      ltv_cap,
      listing_id,
      user_id,
    } = request;

    // Calculate loan amount and LTV
    const loan_amount = purchase_price - down_payment;
    const ltv_ratio = (loan_amount / purchase_price) * 100;

    // Get user profile if authenticated
    let userProfile = null;
    let userProfileUsed = false;
    if (user_id) {
      try {
        userProfile = await findOneProfile({
          where: { user_id: user_id },
        });
        userProfileUsed = !!userProfile;
      } catch (error) {
        console.log("Could not fetch user profile:", error);
      }
    }

    // Convert years to months for filtering
    const term_months = tenor_years * 12;

    // Fetch all products with translations
    let products = await findAllLenderProductsWithTranslations(
      languageOptions.lang === "en" ? undefined : languageOptions.lang
    );

    // Filter products based on criteria
    products = products.filter((product: any) => {
      // Basic filters
      if (!product.is_active || product.deleted_at) return false;

      // LTV filter
      if (ltv_cap && ltv_cap < 100 && product.max_ltv_pct && product.max_ltv_pct < ltv_cap) {
        return false;
      }

      // Term filter
      if (term_months && product.term_months && product.term_months < term_months) {
        return false;
      }

      return true;
    });

    // Calculate recommendations with scoring
    const recommendations: ProductRecommendation[] = [];

    for (const product of products) {
      const recommendation = calculateProductRecommendation(
        product,
        request,
        userProfile
      );

      // Filter by monthly limit if provided
      if (
        monthly_limit &&
        recommendation.estimated_monthly_payment > monthly_limit
      ) {
        continue;
      }

      recommendations.push(recommendation);
    }

    // Sort by score (highest first)
    recommendations.sort((a, b) => b.score - a.score);

    // Add ranks
    recommendations.forEach((rec, index) => {
      rec.rank = index + 1;
    });

    // Calculate estimated monthly payment range
    const monthlyPayments = recommendations.map(
      (r) => r.estimated_monthly_payment
    );
    const estimated_monthly_range = {
      min: monthlyPayments.length > 0 ? Math.min(...monthlyPayments) : 0,
      max: monthlyPayments.length > 0 ? Math.max(...monthlyPayments) : 0,
    };

    return {
      recommendations: recommendations.slice(0, 20), // Limit to top 20
      request_summary: {
        loan_amount,
        ltv_ratio,
        estimated_monthly_range,
      },
      filters_applied: {
        market,
        residency,
        employment,
        tenor_years,
        monthly_limit,
        ltv_cap,
      },
      user_profile_used: userProfileUsed,
    };
  } catch (error) {
    console.error("Error in financing recommendation service:", error);
    throw error;
  }
};

function calculateProductRecommendation(
  product: any,
  request: RecommendationRequest,
  userProfile: any
): ProductRecommendation {
  const {
    purchase_price,
    down_payment,
    tenor_years,
    monthly_limit,
    employment,
    residency,
  } = request;

  const loan_amount = purchase_price - down_payment;
  const ltv_ratio = (loan_amount / purchase_price) * 100;

  // Use average interest rate for calculation
  const interest_rate =
    (product.headline_range_min_pct + product.headline_range_max_pct) / 2;

  // Calculate monthly payment using standard loan formula
  const monthly_rate = interest_rate / 100 / 12;
  const num_payments = tenor_years * 12;
  const estimated_monthly_payment =
    (loan_amount * (monthly_rate * Math.pow(1 + monthly_rate, num_payments))) /
    (Math.pow(1 + monthly_rate, num_payments) - 1);

  // Calculate total interest and processing fee
  const total_interest = estimated_monthly_payment * num_payments - loan_amount;
  const processing_fee_amount = 0; // Processing fee not available in current schema

  // Calculate scoring reasons
  const reasons = {
    affordability: calculateAffordabilityScore(
      estimated_monthly_payment,
      monthly_limit,
      loan_amount,
      product
    ),
    suitability: calculateSuitabilityScore(
      product,
      employment,
      residency,
      ltv_ratio,
      userProfile
    ),
    fees: calculateFeesScore(product, loan_amount),
    popularity: calculatePopularityScore(product),
  };

  // Calculate overall score (weighted average)
  const score =
    reasons.affordability * 0.35 +
    reasons.suitability * 0.3 +
    reasons.fees * 0.2 +
    reasons.popularity * 0.15;

  return {
    product: formatProductForResponse(product),
    score: Math.round(score * 100) / 100,
    rank: 0, // Will be set later
    reasons,
    estimated_monthly_payment:
      Math.round(estimated_monthly_payment * 100) / 100,
    loan_amount,
    ltv_ratio: Math.round(ltv_ratio * 100) / 100,
    total_interest: Math.round(total_interest * 100) / 100,
    processing_fee_amount: Math.round(processing_fee_amount * 100) / 100,
  };
}

function calculateAffordabilityScore(
  monthlyPayment: number,
  monthlyLimit?: number,
  loanAmount?: number,
  product?: any
): number {
  let score = 70; // Base score

  // If user provided monthly limit, heavily weight this
  if (monthlyLimit) {
    const utilizationRatio = monthlyPayment / monthlyLimit;
    if (utilizationRatio <= 0.7) {
      score = 95; // Very affordable
    } else if (utilizationRatio <= 0.8) {
      score = 85; // Good affordability
    } else if (utilizationRatio <= 0.9) {
      score = 75; // Moderate affordability
    } else if (utilizationRatio <= 1.0) {
      score = 60; // Just within budget
    } else {
      score = 20; // Over budget
    }
  }

  // Adjust based on interest rate competitiveness
  if (product?.headline_range_min_pct < 3.0) {
    score += 10; // Very competitive rate
  } else if (product?.headline_range_min_pct < 4.0) {
    score += 5; // Good rate
  } else if (product?.headline_range_min_pct > 6.0) {
    score -= 10; // High rate
  }

  return Math.max(0, Math.min(100, score));
}

function calculateSuitabilityScore(
  product: any,
  employment: string,
  residency: string,
  ltvRatio: number,
  userProfile: any
): number {
  let score = 50; // Base score

  // LTV suitability (only field available in current schema)
  if (product.max_ltv_pct) {
    const ltvBuffer = product.max_ltv_pct - ltvRatio;
    if (ltvBuffer >= 20) {
      score += 15; // Plenty of LTV headroom
    } else if (ltvBuffer >= 10) {
      score += 10; // Good LTV position
    } else if (ltvBuffer >= 5) {
      score += 5; // Adequate LTV
    }
  }

  // Basic scoring based on available data
  // Employment, residency, age, salary fields not available in current schema
  // Give neutral score for these factors
  score += 20; // Base suitability score

  return Math.max(0, Math.min(100, score));
}

function calculateFeesScore(product: any, loanAmount: number): number {
  let score = 80; // Base score

  // Fee information not available in current schema
  // Give neutral fee score based on early settlement rules if available
  if (product.early_settlement_rules) {
    // Penalize if early settlement rules are restrictive
    score -= 10;
  }

  return Math.max(0, Math.min(100, score));
}

function calculatePopularityScore(product: any): number {
  let score = 60; // Base score

  // Lender reputation (simplified - could be based on actual ratings)
  const lenderName = product.lender?.name?.toLowerCase() || "";
  if (
    lenderName.includes("emirates nbd") ||
    lenderName.includes("adcb") ||
    lenderName.includes("fab")
  ) {
    score += 20; // Major UAE banks
  } else if (
    lenderName.includes("islamic") ||
    lenderName.includes("dubai islamic")
  ) {
    score += 15; // Islamic banks
  } else if (lenderName.includes("mashreq") || lenderName.includes("cbd")) {
    score += 10; // Other established banks
  }

  // Product age (newer products might be more competitive)
  const productAge =
    new Date().getTime() - new Date(product.created_at).getTime();
  const daysOld = productAge / (1000 * 60 * 60 * 24);
  if (daysOld < 90) {
    score += 10; // New product
  } else if (daysOld < 365) {
    score += 5; // Recent product
  }

  // Could add actual usage metrics, customer reviews, etc.

  return Math.max(0, Math.min(100, score));
}

function calculateAge(dateOfBirth: string): number {
  const birth = new Date(dateOfBirth);
  const today = new Date();
  const age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    return age - 1;
  }

  return age;
}

function formatProductForResponse(product: any) {
  const translation = product.translations?.[0];
  const lenderTranslation = product.lender?.translations?.[0];

  return {
    id: product.id,
    product_code: product.product_code,
    marketing_title: translation?.marketing_title || null,
    marketing_bullets: translation?.marketing_bullets || [],
    lender: {
      id: product.lender?.id,
      name: lenderTranslation?.name || product.lender?.name,
      logo_url: product.lender?.logo_url,
      description:
        lenderTranslation?.description || product.lender?.description,
    },
    rate_type: product.rate_type,
    headline_range_min_pct: product.headline_range_min_pct,
    headline_range_max_pct: product.headline_range_max_pct,
    min_downpayment_pct: product.min_downpayment_pct,
    max_ltv_pct: product.max_ltv_pct,
    term_months: product.term_months,
    early_settlement_rules: product.early_settlement_rules,
    financing_category: product.financing_category,
    is_active: product.is_active,
  };
}
