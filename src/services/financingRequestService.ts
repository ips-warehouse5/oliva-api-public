import {
  createFinancingApplication,
  findFinancingApplicationWithDetails,
  findUserApplications,
  updateFinancingApplication,
  deleteFinancingApplication,
  financingApplicationsFindAndCountAll,
} from "../repositories/FinancingApplicationsRepository";
import { findAllLenderProducts, findOneLenderProduct } from "../repositories/LenderProductsRepository";
import { findWithTranslations } from "../repositories/FinancingDocumentRequirementsRepository";
import { db } from "../models";
import { calculateRateRange, findTranslation } from "@/helpers/common";
import { getDetailedFinancingType } from "./advisorBaseOnFinanceService";
import { findOneAdvisorFinancingType } from "@/repositories/AdvisorFinancingTypeRepository";
import { findOneLender } from "@/repositories/LendersRepository";
import { findOneFinancingType } from "@/repositories/FinancingTypesRepository";
const {
  FinancingTypeLang,
  AdvisorFinancingType,
  Advisors,
  FinancingTypes,
  AdvisorTranslations,
} = db;

interface CreateFinancingRequestInput {
  product_id: string;
  listing_id?: string;
  inputs: {
    market: string;
    residency: string;
    employment: string;
    purchase_price: number;
    down_payment: number;
    tenor_years: number;
    monthly_limit?: number;
    ltv_cap?: number;
  };
  consent: {
    credit_pull: boolean;
  };
}

interface FinancingRequestServiceOptions {
  userId: string;
  lang?: string;
}

const defaultLanguage = "en";

/**
 * Create a new financing application request
 */
export const createFinancingRequest = async (
  data: CreateFinancingRequestInput,
  options: FinancingRequestServiceOptions
) => {
  const { userId } = options;

  // Validate that the product exists
  const product = await findOneLenderProduct({
    where: {
      id: data.product_id,
      is_active: true,
      deleted_at: null,
    },
  });

  if (!product) {
    throw new Error("Product not found or is inactive");
  }

  // Create the application with draft status
  const applicationData: any = {
    user_id: userId,
    lender_product_id: data.product_id,
    status: "draft",
    consent_credit_pull: data.consent.credit_pull,
    consent_at: data.consent.credit_pull ? new Date() : null,
    notes: JSON.stringify({
      listing_id: data.listing_id || null,
      inputs: data.inputs,
    }),
  };

  const application = await createFinancingApplication(applicationData);

  return {
    application_id: application.id,
  };
};

/**
 * Submit a financing application (change status from draft to submitted)
 */
export const submitFinancingRequest = async (
  applicationId: string,
  userId: string
) => {
  // Find the application and verify ownership
  const application = await findFinancingApplicationWithDetails(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.user_id !== userId) {
    throw new Error("You don't have permission to submit this application");
  }

  if (application.status !== "draft") {
    throw new Error(
      `Application cannot be submitted. Current status: ${application.status}`
    );
  }

  if (!application.consent_credit_pull) {
    throw new Error(
      "Credit pull consent is required to submit the application"
    );
  }

  // Update status to submitted
  await updateFinancingApplication(
    {
      status: "submitted",
      submitted_at: new Date(),
    },
    {
      where: { id: applicationId },
    }
  );

  return {
    application_id: applicationId,
    status: "submitted",
    submitted_at: new Date(),
  };
};

/**
 * Get a single financing application by ID
 */
export const getFinancingRequestById = async (
  applicationId: string,
  userId: string
) => {
  const application = await findFinancingApplicationWithDetails(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.user_id !== userId) {
    throw new Error("You don't have permission to view this application");
  }

  // Parse notes to extract inputs and listing_id
  let parsedNotes: any = {};
  try {
    if (application.notes) {
      parsedNotes = JSON.parse(application.notes);
    }
  } catch (error) {
    console.error("Error parsing application notes:", error);
  }

  return {
    id: application.id,
    user_id: application.user_id,
    status: application.status,
    consent_credit_pull: application.consent_credit_pull,
    consent_at: application.consent_at,
    submitted_at: application.submitted_at,
    decision_at: application.decision_at,
    listing_id: parsedNotes.listing_id || null,
    inputs: parsedNotes.inputs || {},
    product: application.lenderProduct
      ? {
          id: application.lenderProduct.id,
          product_code: application.lenderProduct.product_code,
          rate_type: application.lenderProduct.rate_type,
          lender: application.lenderProduct.lender
            ? {
                id: application.lenderProduct.lender.id,
                name: application.lenderProduct.lender.name,
                logo: application.lenderProduct.lender.logo,
              }
            : null,
        }
      : null,
    documents: application.documents || [],
    created_at: application.created_at,
    updated_at: application.updated_at,
  };
};

/**
 * Get all financing applications for the current user
 */
export const getUserFinancingRequests = async (
  userId: string,
  filters: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}
) => {
  const { status, page = 1, limit = 10 } = filters;

  const whereClause: any = {
    user_id: userId,
    deleted_at: null,
  };

  if (status) {
    whereClause.status = status;
  }

  const offset = (page - 1) * limit;

  const result = await financingApplicationsFindAndCountAll({
    where: whereClause,
    include: [
      {
        model: db.LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: db.Lenders,
            as: "lender",
          },
        ],
      },
    ],
    order: [["created_at", "DESC"]],
    limit,
    offset,
  });

  const applications = result.rows.map((app: any) => {
    let parsedNotes: any = {};
    try {
      if (app.notes) {
        parsedNotes = JSON.parse(app.notes);
      }
    } catch (error) {
      console.error("Error parsing application notes:", error);
    }

    return {
      id: app.id,
      status: app.status,
      consent_credit_pull: app.consent_credit_pull,
      submitted_at: app.submitted_at,
      decision_at: app.decision_at,
      listing_id: parsedNotes.listing_id || null,
      product: app.lenderProduct
        ? {
            id: app.lenderProduct.id,
            product_code: app.lenderProduct.product_code,
            rate_type: app.lenderProduct.rate_type,
            lender: app.lenderProduct.lender
              ? {
                  id: app.lenderProduct.lender.id,
                  name: app.lenderProduct.lender.name,
                  logo: app.lenderProduct.lender.logo,
                }
              : null,
          }
        : null,
      created_at: app.created_at,
      updated_at: app.updated_at,
    };
  });

  return {
    applications,
    pagination: {
      total: result.count,
      page,
      limit,
      total_pages: Math.ceil(result.count / limit),
    },
  };
};

/**
 * Update financing application status (admin function, but can be used by users for draft updates)
 */
export const updateFinancingRequestStatus = async (
  applicationId: string,
  userId: string,
  data: {
    status?: string;
    notes?: string;
  }
) => {
  const application = await findFinancingApplicationWithDetails(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.user_id !== userId) {
    throw new Error("You don't have permission to update this application");
  }

  const updateData: any = {};

  if (data.status) {
    updateData.status = data.status;

    // Set decision_at if status is approved or rejected
    if (data.status === "approved" || data.status === "rejected") {
      updateData.decision_at = new Date();
    }
  }

  if (data.notes !== undefined) {
    // Merge with existing notes if they exist
    let existingNotes: any = {};
    try {
      if (application.notes) {
        existingNotes = JSON.parse(application.notes);
      }
    } catch (error) {
      console.error("Error parsing existing notes:", error);
    }

    existingNotes.user_notes = data.notes;
    updateData.notes = JSON.stringify(existingNotes);
  }

  await updateFinancingApplication(updateData, {
    where: { id: applicationId },
  });

  return {
    application_id: applicationId,
    ...updateData,
  };
};

/**
 * Delete (soft delete) a financing application
 */
export const deleteFinancingRequest = async (
  applicationId: string,
  userId: string
) => {
  const application = await findFinancingApplicationWithDetails(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.user_id !== userId) {
    throw new Error("You don't have permission to delete this application");
  }

  // Only allow deletion of draft applications
  if (application.status !== "draft") {
    throw new Error("Only draft applications can be deleted");
  }

  await deleteFinancingApplication({
    where: { id: applicationId },
  });

  return {
    application_id: applicationId,
    message: "Application deleted successfully",
  };
};

export const getRequiredDocuments = async (
  financingType: string,
  buyerType: string,
  languageCode: string = "en",
  lenderId?: string
) => {
  const requirements = await findWithTranslations(
    financingType,
    buyerType,
    languageCode
  );

  // 🔹 NEW: gather lender products for this financing type (optionally filtered by lender)
  const lenderProducts = await findAllLenderProducts({
    where: {
      is_active: true,
      deleted_at: null,
      financing_type_id: financingType,
      ...(lenderId ? { lender_id: lenderId } : {}),
    },
    include: [
      {
        model: db.FinancingTypes,
        as: "financing_type",
        where: { is_active: true, deleted_at: null },
        required: false,
      },
    ],
  });

  // 🔹 NEW: compute rate range for this financing type
  const rate_range =
    lenderProducts && lenderProducts.length > 0
      ? calculateRateRange(lenderProducts)
      : null;

  const advisorFinancingType = await findOneAdvisorFinancingType({
    where: {
      financing_type_id: financingType,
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
                where: { code: languageCode },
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
        required: true,
      },
    ],
  });

  const financingTypes = await findOneFinancingType({
    where: {
      id: financingType,
    },
    include: [
      {
        model: db.FinancingTypeLang,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
            attributes: ['id', 'code', 'name'],
          },
        ],
        required: false,
      },
    ],
  });

  // Filter translation by language code
  const financingTypeTranslation = financingTypes?.translations?.find(
    (t: any) => t.language?.code === languageCode
  ) || financingTypes?.translations?.[0];

  // Convert to plain object to avoid circular references
  const plainFinancingTypeTranslation = financingTypeTranslation
    ? JSON.parse(JSON.stringify(financingTypeTranslation))
    : null;
  
  let lender: any = {};
  if (lenderId) {
    lender = await findOneLender({
      where: {
        id: lenderId,
      },
    });
  }

  if (!requirements || requirements.length === 0) {
    return {
      financing_type: financingType,
      buyer_type: buyerType,
      required_documents: [],
      optional_documents: [],
      total_required: 0,
      total_optional: 0,
      // 🔹 NEW: include rate range in both empty and non-empty flows
      rate_range, // { min: number, max: number } | null
      lender: {
        lender_name: lender.name ?? null,
        lender_logo: (lender as any)?.logo_asset_url ?? null,
      },
      financingTypes: plainFinancingTypeTranslation
        ? {
            ...plainFinancingTypeTranslation,
            rate_range,
          }
        : null,
      advisor: advisorFinancingType?.advisor?.translations?.[0],
    };
  }

  const formatDocument = (req: any) => {
    const docTypeTranslation = req.documentType?.translations?.[0];
    const reqTranslation = req.translations?.[0];

    return {
      id: req.id,
      document_type_id: req.document_type_id,
      document_code: req.documentType?.code || null,
      category: req.documentType?.category || null,
      icon: req.documentType?.icon || null,
      name:
        docTypeTranslation?.name ||
        req.documentType?.code ||
        "Untitled Document",
      description: docTypeTranslation?.description || null,
      help_text: reqTranslation?.help_text || req.help_text || null,
      quantity: req.quantity || 1,
      is_required: req.is_required,
      display_order: req.display_order,
    };
  };

  const requiredDocuments = requirements
    .filter((req: any) => req.is_required)
    .map(formatDocument);

  const optionalDocuments = requirements
    .filter((req: any) => !req.is_required)
    .map(formatDocument);

  // Get detailed financing type information if financing_type_id was provided
  let detailedFinancingType = null;
  if (financingType && advisorFinancingType.financingType) {
    detailedFinancingType = await getDetailedFinancingType(
      financingType,
      languageCode
    );
  }
  const advisorTranslation = findTranslation(
    advisorFinancingType.advisor.translations,
    languageCode
  );

  return {
    financing_type: financingType,
    buyer_type: buyerType,
    required_documents: requiredDocuments,
    optional_documents: optionalDocuments,
    total_required: requiredDocuments.length,
    total_optional: optionalDocuments.length,
    // 🔹 NEW: include rate range in final payload
    rate_range, // { min: number, max: number } | null
    lender: {
      lender_name: lender?.name ?? null,
      lender_logo: (lender as any)?.logo_asset_url ?? null,
    },
    financingTypes: plainFinancingTypeTranslation
      ? {
          ...plainFinancingTypeTranslation,
          rate_range,
        }
      : null,
    advisor: {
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
};
