import { db } from "../models";
import { findAllFinancingTypes } from "../repositories/FinancingTypesRepository";
import { findAllLenderProducts } from "../repositories/LenderProductsRepository";
import {
  calculateRateRange,
  findTranslation,
  formatInterestRateRange,
} from "../helpers/common";
import { findOneAdvisorFinancingType } from "../repositories/AdvisorFinancingTypeRepository";

const { AdvisorFinancingType, Advisors, FinancingTypes, AdvisorTranslations } =
  db;

// Helper function to format financing features
const formatFeatures = (features: any[], lang: string) => {
  return features.map((feature: any) => {
    const featureTranslation = findTranslation(feature.translations, lang);
    return {
      id: feature.id,
      text: featureTranslation?.feature_text || "",
      sort_order: feature.sort_order,
    };
  });
};

/**
 * Get detailed financing type information
 * @param financingTypeId - Financing type ID
 * @param lang - Language code
 * @returns Detailed financing type information
 */
export const getDetailedFinancingType = async (
  financingTypeId: string,
  lang: string = "en"
) => {
  const financingType = await findAllFinancingTypes({
    where: { id: financingTypeId, is_active: true, deleted_at: null },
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
  });

  if (!financingType || financingType.length === 0) {
    return null;
  }

  const type = financingType[0];
  const translation = findTranslation(type.translations, lang);
  const features = type.features ? formatFeatures(type.features, lang) : [];

  // Get lender products to calculate interest rates
  const lenderProducts = await findAllLenderProducts({
    where: {
      financing_type_id: financingTypeId,
      is_active: true,
      deleted_at: null,
    },
  });

  // Calculate rate range
  const rateRange =
    lenderProducts.length > 0
      ? calculateRateRange(lenderProducts)
      : { min: 0, max: 0 };

  return {
    id: type.id,
    slug: type.slug,
    title: translation?.title || "",
    description: translation?.description || "",
    interest_rate_range: formatInterestRateRange(rateRange.min, rateRange.max),
    interest_rate_min: rateRange.min,
    interest_rate_max: rateRange.max,
    features: features,
    is_active: type.is_active,
  };
};

/**
 * Get advisor by financing type ID or default advisor
 * @param financingTypeId - Optional financing type ID
 * @param lang - Language code for localization
 * @returns Advisor object with financing type details
 */
const getAdvisorByFinancingType = async (
  financingTypeId?: string,
  lang: string = "en"
) => {
  try {
    let advisorFinancingType = null;

    // Case 1: Financing type ID is provided
    if (financingTypeId) {
      // Try to find advisor for specific financing type
      advisorFinancingType = await findOneAdvisorFinancingType({
        where: {
          financing_type_id: financingTypeId,
          deleted_at: null,
        },
        include: [
          {
            model: Advisors,
            as: "advisor",
            where: {
              is_active: true,
              deleted_at: null,
            },
            required: true,
            include: [
              {
                model: AdvisorTranslations,
                as: "translations",
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    where: { code: lang },
                    required: true,
                  },
                ],
                required: false,
              },
            ],
          },
          {
            model: FinancingTypes,
            as: "financingType",
            where: {
              deleted_at: null,
            },
            include: [
              {
                model: db.FinancingCategories,
                as: "category",
                where: {
                  deleted_at: null,
                },
              },
            ],
            required: true,
          },
        ],
      });
    }

    // Case 2: No financing type provided OR not found for specific type
    // Get default advisor
    if (!advisorFinancingType) {
      advisorFinancingType = await findOneAdvisorFinancingType({
        where: {
          is_default: true,
          deleted_at: null,
        },
        include: [
          {
            model: Advisors,
            as: "advisor",
            where: {
              is_active: true,
              deleted_at: null,
            },
            required: true,
            include: [
              {
                model: AdvisorTranslations,
                as: "translations",
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    where: { code: lang },
                    required: true,
                  },
                ],
                required: false,
              },
            ],
          },
          {
            model: FinancingTypes,
            as: "financingType",
            where: {
              deleted_at: null,
            },
            include: [
              {
                model: db.FinancingCategories,
                as: "category",
                where: {
                  deleted_at: null,
                },
              },
            ],
            required: false, // Default might not have specific financing type
          },
        ],
      });
    }

    if (!advisorFinancingType) {
      return {
        success: false,
        message: "No advisor found. Please contact support.",
        data: null,
      };
    }

    // Get detailed financing type information if financing_type_id was provided
    let detailedFinancingType = null;
    if (financingTypeId && advisorFinancingType.financingType) {
      detailedFinancingType = await getDetailedFinancingType(
        financingTypeId,
        lang
      );
    }

    // Get translation for advisor
    const advisorTranslation = findTranslation(
      advisorFinancingType.advisor.translations,
      lang
    );

    return {
      success: true,
      message: "Advisor retrieved successfully",
      data: {
        id: advisorFinancingType.advisor.id,
        full_name:
          advisorTranslation?.name || advisorFinancingType.advisor.full_name,
        title: advisorTranslation?.title || null,
        headline_kpi: advisorTranslation?.headline_kpi || null,
        bio: advisorTranslation?.bio || null,
        typical_response_sla: advisorFinancingType.advisor.typical_response_sla,
        avatar_url: advisorFinancingType.advisor.avatar_url,
        is_active: advisorFinancingType.advisor.is_active,
        is_default: advisorFinancingType.is_default,
        finance_category: advisorFinancingType.financingType?.category,
        financing_type:
          detailedFinancingType ||
          (advisorFinancingType.financingType
            ? {
                id: advisorFinancingType.financingType.id,
                name: advisorFinancingType.financingType.name,
                code: advisorFinancingType.financingType.code,
              }
            : null),
      },
    };
  } catch (error: any) {
    console.error("Error in getAdvisorByFinancingType:", error);
    return {
      success: false,
      message: error.message || "Failed to retrieve advisor",
      data: null,
    };
  }
};

/**
 * Get all advisors with their financing types
 */
const getAllAdvisorsWithFinancingTypes = async (lang: string = "en") => {
  try {
    const advisors = await Advisors.findAll({
      where: {
        is_active: true,
        deleted_at: null,
      },
      include: [
        {
          model: AdvisorTranslations,
          as: "translations",
          include: [
            {
              model: db.Language,
              as: "language",
              where: { code: lang },
              required: true,
            },
          ],
          required: false,
        },
        {
          model: AdvisorFinancingType,
          as: "financingTypes",
          include: [
            {
              model: FinancingTypes,
              as: "financingType",
              where: {
                deleted_at: null,
              },
              required: false,
            },
          ],
          where: {
            deleted_at: null,
          },
          required: false,
        },
      ],
      order: [
        ["full_name", "ASC"],
        [
          { model: AdvisorFinancingType, as: "financingTypes" },
          "is_default",
          "DESC",
        ],
      ],
    });

    // Format response with translations
    const formattedAdvisors = advisors.map((advisor: any) => {
      const translation = findTranslation(advisor.translations, lang);
      return {
        id: advisor.id,
        full_name: translation?.name || advisor.full_name,
        title: translation?.title || null,
        headline_kpi: translation?.headline_kpi || null,
        bio: translation?.bio || null,
        typical_response_sla: advisor.typical_response_sla,
        avatar_url: advisor.avatar_url,
        is_active: advisor.is_active,
        financing_types: advisor.financingTypes,
      };
    });

    return {
      success: true,
      message: "Advisors retrieved successfully",
      data: formattedAdvisors,
    };
  } catch (error: any) {
    console.error("Error in getAllAdvisorsWithFinancingTypes:", error);
    return {
      success: false,
      message: error.message || "Failed to retrieve advisors",
      data: null,
    };
  }
};

/**
 * Get advisor by ID with financing types
 */
const getAdvisorById = async (advisorId: string, lang: string = "en") => {
  try {
    const advisor = await Advisors.findOne({
      where: {
        id: advisorId,
        deleted_at: null,
      },
      include: [
        {
          model: AdvisorTranslations,
          as: "translations",
          include: [
            {
              model: db.Language,
              as: "language",
              where: { code: lang },
              required: true,
            },
          ],
          required: false,
        },
        {
          model: AdvisorFinancingType,
          as: "financingTypes",
          include: [
            {
              model: FinancingTypes,
              as: "financingType",
              where: {
                deleted_at: null,
              },
              required: false,
            },
          ],
          where: {
            deleted_at: null,
          },
          required: false,
        },
      ],
    });

    if (!advisor) {
      return {
        success: false,
        message: "Advisor not found",
        data: null,
      };
    }

    // Get translation
    const translation = findTranslation(advisor.translations, lang);

    const formattedAdvisor = {
      id: advisor.id,
      full_name: translation?.name || advisor.full_name,
      title: translation?.title || null,
      headline_kpi: translation?.headline_kpi || null,
      bio: translation?.bio || null,
      typical_response_sla: advisor.typical_response_sla,
      avatar_url: advisor.avatar_url,
      is_active: advisor.is_active,
      financing_types: advisor.financingTypes,
    };

    return {
      success: true,
      message: "Advisor retrieved successfully",
      data: formattedAdvisor,
    };
  } catch (error: any) {
    console.error("Error in getAdvisorById:", error);
    return {
      success: false,
      message: error.message || "Failed to retrieve advisor",
      data: null,
    };
  }
};

export {
  getAdvisorByFinancingType,
  getAllAdvisorsWithFinancingTypes,
  getAdvisorById,
};
