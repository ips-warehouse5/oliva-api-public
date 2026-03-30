import { findAllFinancingCategories } from "../repositories/FinancingCategoriesRepository";
import { findAllFinancingTypes } from "../repositories/FinancingTypesRepository";
import { findAllLenderProducts } from "../repositories/LenderProductsRepository";
import { db } from "../models";
import { calculateRateRange, createError, formatInterestRateRange } from "@/helpers/common";
import { findWithTranslations } from "@/repositories/FinancingDocumentRequirementsRepository";
import { findOneEmploymentStatus } from "@/repositories/EmploymentStatusRepository";
import { Transaction } from "sequelize";

interface FinancingServiceOptions {
  lang?: string;
}

interface FinancingCategory {
  id: string;
  slug: string;
  title: string;
  types: FinancingType[];
  is_active: boolean;
}

interface FinancingType {
  id: string;
  slug: string;
  title: string;
  description: string;
  features: FinancingFeature[];
  is_active: boolean;
}

interface FinancingFeature {
  id: string;
  text: string;
  sort_order: number;
}

interface FinancingCategorySimple {
  id: string;
  slug: string;
  title: string;
  is_active: boolean;
}

interface ProductFilters {
  market?: string;
  residency?: "res" | "nonres";
  employment?: "employed" | "self" | "company";
  type?:
    | "fixed"
    | "variable"
    | "commercial"
    | "lease_rental"
    | "off_plan"
    | "seller"
    | "lombard"
    | "bridge"
    | "islamic";
  amount?: number;
  tenor_years?: number;
}

interface MetaInfo {
  enums: {
    product_types: Array<{ key: string; label_key: string }>;
    markets: Array<{ key: string; label_key: string; flag_url?: string }>;
    residency_types: Array<{ key: string; label_key: string }>;
    employment_types: Array<{ key: string; label_key: string }>;
  };
  defaults: {
    apr_range: { min: number; max: number };
    ltv_range: { min: number; max: number };
    tenor_range: { min: number; max: number };
  };
  fee_keys: {
    [key: string]: string;
  };
}

const defaultLanguage = "en";

// Find translation for specified language
const findTranslation = (translations: any[], lang: string) => {
  return translations?.find((t: any) => t.language?.code === lang);
};

//Format financing features
const formatFeatures = (features: any[], lang: string): FinancingFeature[] => {
  return features.map((feature: any) => {
    const featureTranslation = findTranslation(feature.translations, lang);

    return {
      id: feature.id,
      text: featureTranslation?.feature_text || "",
      sort_order: feature.sort_order,
    };
  });
};

// Format financing types with their features and rate ranges
const formatTypes = (
  types: any[],
  lang: string,
  typeRateRanges?: Map<string, { min: number; max: number }>
): FinancingType[] => {
  return types.map((type: any) => {
    const translation = findTranslation(type.translations, lang);
    const features = type.features ? formatFeatures(type.features, lang) : [];

    // Get rate range from aggregated lender products or default to 0
    const rateRange = typeRateRanges?.get(type.id) || { min: 0, max: 0 };

    return {
      id: type.id,
      slug: type.slug,
      title: translation?.title || "",
      description: translation?.description || "",
      interest_rate_range: formatInterestRateRange(
        rateRange.min,
        rateRange.max
      ),
      interest_rate_min: rateRange.min,
      interest_rate_max: rateRange.max,
      features: features.sort(
        (a: FinancingFeature, b: FinancingFeature) =>
          a.sort_order - b.sort_order
      ),
      is_active: type.is_active,
    };
  });
};

// Format categories with their types and features
const formatCategoriesWithTypes = (
  categories: any[],
  lang: string,
  typeRateRanges?: Map<string, { min: number; max: number }>
): FinancingCategory[] => {
  return categories.map((category: any) => {
    const categoryTranslation = findTranslation(category.translations, lang);
    const types = category.financingTypes
      ? formatTypes(category.financingTypes, lang, typeRateRanges)
      : [];

    return {
      id: category.id,
      slug: category.slug,
      title: categoryTranslation?.title || "",
      types: types,
      is_active: category.is_active,
    };
  });
};

// Format categories without types (simple format)
const formatCategoriesSimple = (
  categories: any[],
  lang: string
): FinancingCategorySimple[] => {
  return categories.map((category: any) => {
    const translation = findTranslation(category.translations, lang);

    return {
      id: category.id,
      slug: category.slug,
      title: translation?.title || "",
      is_active: category.is_active,
    };
  });
};

// Get supported languages
export const getSupportedLanguages = (): string[] => {
  return ["en", "es", "ru", "zh", "hi"];
};

// Get all financing options with categories, types, and features
export const getAllFinancingOptions = async (
  options: FinancingServiceOptions = {}
): Promise<{
  categories: FinancingCategory[];
  total_categories: number;
  language: string;
}> => {
  const { lang = defaultLanguage } = options;

  const categories = await findAllFinancingCategories({
    where: { is_active: true, deleted_at: null },
    include: [
      {
        model: db.FinancingCategoryLang,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
            where: { code: lang, is_active: true, deleted_at: null },
            required: false,
          },
        ],
      },
      {
        model: db.FinancingTypes,
        as: "financingTypes",
        where: { is_active: true, deleted_at: null },
        required: false,
        include: [
          {
            model: db.FinancingTypeLang,
            as: "translations",
            include: [
              {
                model: db.Language,
                as: "language",
                where: { code: lang, is_active: true, deleted_at: null },
                required: false,
              },
            ],
          },
          {
            model: db.FinancingFeatures,
            as: "features",
            include: [
              {
                model: db.FinancingFeatureLang,
                as: "translations",
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    where: { code: lang, is_active: true, deleted_at: null },
                    required: false,
                  },
                ],
              },
            ],
            order: [["sort_order", "ASC"]],
          },
        ],
      },
    ],
  });

  // Get lender products to calculate interest rates per financing type
  const lenderProducts = await findAllLenderProducts({
    where: { is_active: true, deleted_at: null },
    include: [
      {
        model: db.FinancingTypes,
        as: "financing_type",
        where: { is_active: true, deleted_at: null },
        required: false,
      },
    ],
  });

  // Create a map of financing type ID to rate ranges
  const typeRateRanges = new Map<string, { min: number; max: number }>();

  // Group lender products by financing type
  const productsByType = new Map<string, any[]>();

  lenderProducts.forEach((product: any) => {
    const financingType = product.financing_type;
    if (financingType) {
      if (!productsByType.has(financingType.id)) {
        productsByType.set(financingType.id, []);
      }
      productsByType.get(financingType.id)!.push(product);
    }
  });

  // Calculate rate ranges for each financing type
  productsByType.forEach((products, typeId) => {
    const rateRange = calculateRateRange(products);
    typeRateRanges.set(typeId, rateRange);
  });

  const formattedCategories = formatCategoriesWithTypes(
    categories,
    lang,
    typeRateRanges
  );

  return {
    categories: formattedCategories,
    total_categories: formattedCategories.length,
    language: lang,
  };
};

// Get only financing categories
export const getFinancingCategories = async (
  options: FinancingServiceOptions = {}
): Promise<{
  categories: FinancingCategorySimple[];
  total: number;
  language: string;
}> => {
  const { lang = defaultLanguage } = options;

  const categories = await findAllFinancingCategories({
    where: { is_active: true, deleted_at: null },
    include: [
      {
        model: db.FinancingCategoryLang,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
            where: { code: lang, is_active: true, deleted_at: null },
            required: false,
          },
        ],
      },
    ],
  });

  const formattedCategories = formatCategoriesSimple(categories, lang);

  return {
    categories: formattedCategories,
    total: formattedCategories.length,
    language: lang,
  };
};

//Get financing types by category slug
export const getFinancingTypesByCategory = async (
  categorySlug: string,
  options: FinancingServiceOptions = {}
): Promise<{
  types: FinancingType[];
  total: number;
  category_slug: string;
  language: string;
}> => {
  const { lang = defaultLanguage } = options;

  // First find the category by slug to get its ID
  const category = await findAllFinancingCategories({
    where: { slug: categorySlug, is_active: true, deleted_at: null },
    limit: 1,
  });

  if (!category || category.length === 0) {
    throw new Error(`Category with slug "${categorySlug}" not found`);
  }

  const types = await findAllFinancingTypes({
    where: {
      financing_category_id: category[0].id,
      is_active: true,
    },
    include: [
      {
        model: db.FinancingTypeLang,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
            where: { code: lang, is_active: true },
            required: false,
          },
        ],
      },
      {
        model: db.FinancingFeatures,
        as: "features",
        include: [
          {
            model: db.FinancingFeatureLang,
            as: "translations",
            include: [
              {
                model: db.Language,
                as: "language",
                where: { code: lang, is_active: true },
                required: false,
              },
            ],
          },
        ],
        order: [["sort_order", "ASC"]],
      },
    ],
  });

  // Get lender products for this category to calculate interest rates
  const lenderProducts = await findAllLenderProducts({
    where: {
      financing_category_id: category[0].id,
      is_active: true,
      deleted_at: null,
    },
  });

  // Create a map of financing type ID to rate ranges
  const typeRateRanges = new Map<string, { min: number; max: number }>();

  // All products in this category apply to all types in this category
  types.forEach((type: any) => {
    const rateRange = calculateRateRange(lenderProducts);
    typeRateRanges.set(type.id, rateRange);
  });

  const formattedTypes = formatTypes(types, lang, typeRateRanges);

  return {
    types: formattedTypes,
    total: formattedTypes.length,
    category_slug: categorySlug,
    language: lang,
  };
};

// Helper function to map financing type slug to product type
const mapFinancingTypeToProductType = (typeSlug: string): string => {
  const mappings: { [key: string]: string } = {
    "fixed-residential": "fixed",
    "variable-residential": "variable",
    "commercial-mortgage": "commercial",
    "lease-rental-based-lending": "lease_rental",
    "off-plan-financing": "off_plan",
    "seller-financing": "seller",
    "lombard-loan": "lombard",
    "bridge-mezzanine": "bridge",
    // Add islamic mapping if needed
  };
  return mappings[typeSlug] || typeSlug;
};

// Helper function to generate label and notes keys
const generateProductKeys = (
  lenderName: string,
  productCode: string,
  typeSlug: string
) => {
  const cleanLenderName = lenderName.toLowerCase().replace(/[^a-z0-9]/g, "_");
  const cleanProductCode = productCode.toLowerCase().replace(/[^a-z0-9]/g, "_");
  const productType = mapFinancingTypeToProductType(typeSlug);

  return {
    label_key: `product.${cleanLenderName}.${cleanProductCode}.label`,
    notes_key: `product.${cleanLenderName}.${cleanProductCode}.notes`,
  };
};

// Helper function to calculate availability state
const calculateAvailabilityState = (
  product: any,
  filters: ProductFilters
): "available" | "limited" | "unavailable" => {
  let constraints = 0;
  let violations = 0;

  // Check amount constraints
  if (filters.amount) {
    constraints++;
    const maxLoanAmount =
      filters.amount / (1 - (product.min_downpayment_pct || 0) / 100);
    if (filters.amount > (maxLoanAmount * (product.max_ltv_pct || 100)) / 100) {
      violations++;
    }
  }

  // Check tenor constraints
  if (filters.tenor_years) {
    constraints++;
    const tenorMonths = filters.tenor_years * 12;
    if (tenorMonths > (product.term_months || 360)) {
      violations++;
    }
  }

  if (violations === 0) return "available";
  if (violations < constraints) return "limited";
  return "unavailable";
};

// Helper function to generate mock fees (since not in current model)
const generateProductFees = (productCode: string, rateType: string): any => {
  const baseFees = {
    origination: 0.5, // 0.5% of loan amount
    valuation: 2500, // Fixed fee
    registration: 1500, // Fixed fee
    legal: 3000, // Fixed fee
  };

  // Adjust fees based on product type
  if (productCode.includes("COMM")) {
    baseFees.origination = 1.0;
    baseFees.valuation = 5000;
    baseFees.legal = 7500;
  } else if (productCode.includes("BRIDGE")) {
    baseFees.origination = 2.0;
    baseFees.valuation = 7500;
    baseFees.legal = 10000;
  }

  return baseFees;
};

// Get financing metadata including enums, defaults, and fee keys
export const getFinancingMeta = async (
  options: FinancingServiceOptions = {}
): Promise<{
  meta: MetaInfo;
  language: string;
}> => {
  const { lang = defaultLanguage } = options;

  // Get available markets (countries with active lenders)
  const countries = await db.Country.findAll({
    where: { is_active: true, deleted_at: null },
    include: [
      {
        model: db.City,
        as: "cities",
        required: true,
        include: [
          {
            model: db.LenderCityAvailability,
            as: "lenderAvailability",
            required: true,
            where: { is_active: true },
            include: [
              {
                model: db.Lenders,
                as: "lender",
                required: true,
                where: { deleted_at: null },
              },
            ],
          },
        ],
      },
    ],
    // group: ["Country.id"],
    // order: [["name", "ASC"]],
  });

  // Get active lender products to calculate default ranges
  const allProducts = await findAllLenderProducts({
    where: { is_active: true, deleted_at: null },
    attributes: [
      "headline_range_min_pct", 
      "headline_range_max_pct",
      "max_ltv_pct",
      "term_months",
    ],
  });

  // Calculate default ranges from actual product data
  let aprMin = 2.0,
    aprMax = 15.0;
  let ltvMin = 50.0,
    ltvMax = 95.0;
  let tenorMin = 5,
    tenorMax = 30;

  if (allProducts.length > 0) {
    const aprRates = allProducts
      .filter((p) => p.headline_range_min_pct && p.headline_range_max_pct)
      .flatMap((p) => [p.headline_range_min_pct, p.headline_range_max_pct]);

    const ltvValues = allProducts
      .filter((p) => p.max_ltv_pct)
      .map((p) => p.max_ltv_pct);

    const tenorValues = allProducts
      .filter((p) => p.term_months)
      .map((p) => Math.floor(p.term_months / 12));

    if (aprRates.length > 0) {
      aprMin = Math.min(...aprRates);
      aprMax = Math.max(...aprRates);
    }

    if (ltvValues.length > 0) {
      ltvMin = Math.min(...ltvValues);
      ltvMax = Math.max(...ltvValues);
    }

    if (tenorValues.length > 0) {
      tenorMin = Math.min(...tenorValues);
      tenorMax = Math.max(...tenorValues);
    }
  }

  // Build the meta response
  const meta: MetaInfo = {
    enums: {
      product_types: [
        { key: "fixed", label_key: "product_type.fixed" },
        { key: "variable", label_key: "product_type.variable" },
        { key: "commercial", label_key: "product_type.commercial" },
        { key: "lease_rental", label_key: "product_type.lease_rental" },
        { key: "off_plan", label_key: "product_type.off_plan" },
        { key: "seller", label_key: "product_type.seller" },
        { key: "lombard", label_key: "product_type.lombard" },
        { key: "bridge", label_key: "product_type.bridge" },
        { key: "islamic", label_key: "product_type.islamic" },
      ],
      markets: countries.map((country: any) => ({
        key: country.iso_code.toLowerCase(),
        label_key: `market.${country.iso_code.toLowerCase()}`,
        flag_url: country.flag_url || null,
      })),
      residency_types: [
        { key: "res", label_key: "residency.resident" },
        { key: "nonres", label_key: "residency.non_resident" },
      ],
      employment_types: [
        { key: "employed", label_key: "employment.salaried" },
        { key: "self", label_key: "employment.self_employed" },
        { key: "company", label_key: "employment.company_owner" },
      ],
    },
    defaults: {
      apr_range: { min: aprMin, max: aprMax },
      ltv_range: { min: ltvMin, max: ltvMax },
      tenor_range: { min: tenorMin, max: tenorMax },
    },
    fee_keys: {
      origination: "fees.origination",
      origination_description: "fees.origination_description",
      valuation: "fees.valuation",
      valuation_description: "fees.valuation_description",
      registration: "fees.registration",
      registration_description: "fees.registration_description",
      legal: "fees.legal",
      legal_description: "fees.legal_description",
      processing: "fees.processing",
      processing_description: "fees.processing_description",
      administration: "fees.administration",
      administration_description: "fees.administration_description",
      early_settlement: "fees.early_settlement",
      early_settlement_description: "fees.early_settlement_description",
      broker: "fees.broker",
      broker_description: "fees.broker_description",
    },
  };

  return {
    meta,
    language: lang,
  };
};

export const getDocumentsByEmploymentStatusWithTranslations = async (
  employmentStatusId: string,
  financingTypeId: string,
  languageCode: string = "en",
  transaction?: Transaction
) => {
  try {
    // Verify employment status exists
    const employmentStatus = await findOneEmploymentStatus({
      where: { id: employmentStatusId, deleted_at: null },
      transaction,
    });

    if (!employmentStatus) {
      throw createError(
        "Employment status not found",
        "EMPLOYMENT_STATUS_NOT_FOUND",
        404
      );
    }

    // Get document requirements with translations
    const documentRequirements = await findWithTranslations(
      financingTypeId,
      employmentStatusId,
      languageCode
    );

    if (!documentRequirements || documentRequirements.length === 0) {
      return {
        documents: [],
        employment_status: {
          id: employmentStatus.id,
          code: employmentStatus.code,
          label: employmentStatus.label,
        },
        message: "No document requirements found",
      };
    }

    // Format the response with translations
    const formattedDocuments = documentRequirements.map((req: any) => {
      const docTranslation = req.documentType?.translations?.[0];
      const reqTranslation = req.translations?.[0];

      return {
        id: req.id,
        document_type_id: req.document_type_id,
        document_code: req.documentType?.code,
        document_category: req.documentType?.category,
        document_icon: req.documentType?.icon,
        document_name: docTranslation?.name || req.documentType?.code,
        document_description: docTranslation?.description,
        is_required: req.is_required,
        quantity: req.quantity,
        display_order: req.display_order,
        help_text: reqTranslation?.help_text || req.help_text,
        financing_type: req.financing_type,
      };
    });

    return {
      documents: formattedDocuments,
      employment_status: {
        id: employmentStatus.id,
        code: employmentStatus.code,
        label: employmentStatus.label,
      },
      language: languageCode,
      message: "Document requirements retrieved successfully",
    };
  } catch (error: any) {
    console.error(
      "Error in getDocumentsByEmploymentStatusWithTranslations service:",
      error
    );
    throw createError(
      error.message || "Failed to retrieve document requirements",
      error.code || "DOCUMENT_FETCH_FAILED",
      error.statusCode || 500
    );
  }
};
