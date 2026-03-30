import { db } from "../models";
import {
  findOneFinancingDocumentRequirement,
  createFinancingDocumentRequirement,
  updateFinancingDocumentRequirement,
} from "../repositories/FinancingDocumentRequirementsRepository";
import { findOneDocumentType } from "../repositories/DocumentTypesRepository";

/**
 * Seeder for financing_document_requirements table
 *
 * Assumes:
 * - FinancingTypes have slugs seeded (including all-cash-purchase, islamic-murabaha-ijara)
 * - EmploymentStatus table has codes: EMPLOYED, SELF_EMPLOYED, COMPANY
 * - DocumentTypes table is seeded with codes
 */
export const seedFinancingDocumentRequirements = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m📋 Seeding financing document requirements...\x1b[0m");

    const { FinancingTypes, EmploymentStatus } = db;

    // Resolve Employment Status IDs
    const EMPLOYED = await EmploymentStatus.findOne({
      where: { code: "EMPLOYED", deleted_at: null },
      transaction: t,
    });
    const SELF_EMPLOYED = await EmploymentStatus.findOne({
      where: { code: "SELF_EMPLOYED", deleted_at: null },
      transaction: t,
    });
    const COMPANY = await EmploymentStatus.findOne({
      where: { code: "COMPANY", deleted_at: null },
      transaction: t,
    });

    if (!EMPLOYED || !SELF_EMPLOYED || !COMPANY) {
      console.log(
        "\x1b[31m✗ Employment statuses not found. Please seed employment statuses first.\x1b[0m"
      );
      await t.rollback();
      return;
    }

    // Resolve Financing Type IDs
    const financingTypeSlugs = [
      "all-cash-purchase",
      "fixed-residential",
      "variable-residential",
      "commercial-mortgage",
      "lease-rental-based-lending",
      "off-plan-financing",
      "seller-financing",
      "islamic-murabaha-ijara",
      "lombard-loan",
    ];

    const financingTypeMap: Record<string, string> = {};
    for (const slug of financingTypeSlugs) {
      const type = await FinancingTypes.findOne({
        where: { slug, deleted_at: null },
        transaction: t,
      });
      if (type) {
        financingTypeMap[slug] = type.id;
      } else {
        console.log(`\x1b[33m⚠ Financing type not found: ${slug}\x1b[0m`);
      }
    }

    // Resolve Document Type IDs
    const documentCodes = [
      "PASSPORT",
      "PROOF_ADDRESS",
      "PAYSLIP",
      "HR_LETTER",
      "BANK_STMT_3M",
      "BANK_STMT_12M",
      "AUDITED_FINANCIALS_2Y",
      "CPA_LETTER",
      "TRADE_LICENSE",
      "CERT_INCORPORATION",
      "UBO_PASSPORT",
      "CREDIT_CONSENT",
      "PROOF_FUNDS",
      "TENANCY_SCHEDULE",
      "DSCR_SPREADSHEET",
      "SPA_PAYMENT_PLAN",
      "SECURITIES_PORTFOLIO",
      "PLEDGE_AGREEMENT",
    ];

    const documentTypeMap: Record<string, string> = {};
    for (const code of documentCodes) {
      const docType = await findOneDocumentType({
        where: { code },
        transaction: t,
      });
      if (docType) {
        documentTypeMap[code] = docType.id;
      } else {
        console.log(`\x1b[33m⚠ Document type not found: ${code}\x1b[0m`);
      }
    }

    const buyerTypeMap = {
      EMPLOYED: EMPLOYED.id,
      SELF_EMPLOYED: SELF_EMPLOYED.id,
      COMPANY: COMPANY.id,
    };

    // Requirements Matrix
    const requirements = [
      // ============================================================================
      // 0. ALL-CASH PURCHASE
      // ============================================================================
      {
        financingTypeSlug: "all-cash-purchase",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "PROOF_FUNDS",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
        ],
      },
      {
        financingTypeSlug: "all-cash-purchase",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "PROOF_FUNDS",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
        ],
      },
      {
        financingTypeSlug: "all-cash-purchase",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
        ],
      },

      // ============================================================================
      // 1. FIXED RESIDENTIAL MORTGAGE
      // ============================================================================
      {
        financingTypeSlug: "fixed-residential",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 4 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },
      {
        financingTypeSlug: "fixed-residential",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },
      {
        financingTypeSlug: "fixed-residential",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },

      // ============================================================================
      // 1. VARIABLE RESIDENTIAL MORTGAGE
      // ============================================================================
      {
        financingTypeSlug: "variable-residential",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 4 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },
      {
        financingTypeSlug: "variable-residential",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },
      {
        financingTypeSlug: "variable-residential",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },

      // ============================================================================
      // 2. COMMERCIAL MORTGAGE
      // ============================================================================
      {
        financingTypeSlug: "commercial-mortgage",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 4 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "TENANCY_SCHEDULE",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
          {
            code: "DSCR_SPREADSHEET",
            is_required: true,
            quantity: 1,
            display_order: 8,
          },
        ],
      },
      {
        financingTypeSlug: "commercial-mortgage",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "TENANCY_SCHEDULE",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
          {
            code: "DSCR_SPREADSHEET",
            is_required: true,
            quantity: 1,
            display_order: 8,
          },
        ],
      },
      {
        financingTypeSlug: "commercial-mortgage",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "TENANCY_SCHEDULE",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "DSCR_SPREADSHEET",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
        ],
      },

      // ============================================================================
      // 3. LEASE-RENTAL BASED LENDING (Same as Commercial - DSCR based)
      // ============================================================================
      {
        financingTypeSlug: "lease-rental-based-lending",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 3 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "TENANCY_SCHEDULE",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "DSCR_SPREADSHEET",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
        ],
      },
      {
        financingTypeSlug: "lease-rental-based-lending",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "TENANCY_SCHEDULE",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "DSCR_SPREADSHEET",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
        ],
      },
      {
        financingTypeSlug: "lease-rental-based-lending",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "TENANCY_SCHEDULE",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "DSCR_SPREADSHEET",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
        ],
      },

      // ============================================================================
      // 4. OFF-PLAN FINANCING
      // ============================================================================
      {
        financingTypeSlug: "off-plan-financing",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 3 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "SPA_PAYMENT_PLAN",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
        ],
      },
      {
        financingTypeSlug: "off-plan-financing",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
          {
            code: "SPA_PAYMENT_PLAN",
            is_required: true,
            quantity: 1,
            display_order: 7,
          },
        ],
      },
      {
        financingTypeSlug: "off-plan-financing",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "SPA_PAYMENT_PLAN",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },

      // ============================================================================
      // 5. SELLER FINANCING
      // ============================================================================
      {
        financingTypeSlug: "seller-financing",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 3 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },
      {
        financingTypeSlug: "seller-financing",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },
      {
        financingTypeSlug: "seller-financing",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },

      // ============================================================================
      // 6. ISLAMIC MURABAHA / IJARA (Same docs as residential mortgage)
      // ============================================================================
      {
        financingTypeSlug: "islamic-murabaha-ijara",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          { code: "PAYSLIP", is_required: true, quantity: 3, display_order: 4 },
          {
            code: "BANK_STMT_3M",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "HR_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },
      {
        financingTypeSlug: "islamic-murabaha-ijara",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "CREDIT_CONSENT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
          {
            code: "CPA_LETTER",
            is_required: true,
            quantity: 1,
            display_order: 6,
          },
        ],
      },
      {
        financingTypeSlug: "islamic-murabaha-ijara",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "BANK_STMT_12M",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "AUDITED_FINANCIALS_2Y",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },

      // ============================================================================
      // 7. LOMBARD LOAN
      // ============================================================================
      {
        financingTypeSlug: "lombard-loan",
        buyerType: "EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "SECURITIES_PORTFOLIO",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "PLEDGE_AGREEMENT",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
        ],
      },
      {
        financingTypeSlug: "lombard-loan",
        buyerType: "SELF_EMPLOYED",
        documents: [
          {
            code: "PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "PROOF_ADDRESS",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "SECURITIES_PORTFOLIO",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "PLEDGE_AGREEMENT",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
        ],
      },
      {
        financingTypeSlug: "lombard-loan",
        buyerType: "COMPANY",
        documents: [
          {
            code: "CERT_INCORPORATION",
            is_required: true,
            quantity: 1,
            display_order: 1,
          },
          {
            code: "TRADE_LICENSE",
            is_required: true,
            quantity: 1,
            display_order: 2,
          },
          {
            code: "UBO_PASSPORT",
            is_required: true,
            quantity: 1,
            display_order: 3,
          },
          {
            code: "SECURITIES_PORTFOLIO",
            is_required: true,
            quantity: 1,
            display_order: 4,
          },
          {
            code: "PLEDGE_AGREEMENT",
            is_required: true,
            quantity: 1,
            display_order: 5,
          },
        ],
      },
    ];

    let totalCreated = 0;
    let totalUpdated = 0;
    let totalSkipped = 0;

    for (const req of requirements) {
      const financingTypeId = financingTypeMap[req.financingTypeSlug];
      const buyerTypeId =
        buyerTypeMap[req.buyerType as keyof typeof buyerTypeMap];

      if (!financingTypeId) {
        console.log(
          `\x1b[33m⚠ Skipping requirements for unknown financing type: ${req.financingTypeSlug}\x1b[0m`
        );
        continue;
      }

      for (const doc of req.documents) {
        const documentTypeId = documentTypeMap[doc.code];

        if (!documentTypeId) {
          console.log(
            `\x1b[33m⚠ Skipping unknown document type: ${doc.code}\x1b[0m`
          );
          totalSkipped++;
          continue;
        }

        // Check if requirement already exists
        const existing = await findOneFinancingDocumentRequirement({
          where: {
            financing_type: financingTypeId,
            buyer_type: buyerTypeId,
            document_type_id: documentTypeId,
          },
          transaction: t,
        });

        if (existing) {
          // Update existing requirement
          await updateFinancingDocumentRequirement(
            {
              is_required: doc.is_required,
              quantity: doc.quantity,
              display_order: doc.display_order,
            },
            {
              where: { id: existing.id },
              transaction: t,
            }
          );
          totalUpdated++;
          console.log(
            `\x1b[33m→ Updated requirement: ${req.financingTypeSlug} | ${req.buyerType} | ${doc.code}\x1b[0m`
          );
        } else {
          // Create new requirement
          await createFinancingDocumentRequirement(
            {
              financing_type: financingTypeId,
              buyer_type: buyerTypeId,
              document_type_id: documentTypeId,
              is_required: doc.is_required,
              quantity: doc.quantity,
              display_order: doc.display_order,
              help_text: null,
            },
            { transaction: t }
          );
          totalCreated++;
          console.log(
            `\x1b[32m✓ Created requirement: ${req.financingTypeSlug} | ${req.buyerType} | ${doc.code}\x1b[0m`
          );
        }
      }
    }

    await t.commit();
    console.log(
      `\x1b[32m✓ Created ${totalCreated} document requirements\x1b[0m`
    );
    console.log(
      `\x1b[33m→ Updated ${totalUpdated} document requirements\x1b[0m`
    );
    if (totalSkipped > 0) {
      console.log(
        `\x1b[31m⚠ Skipped ${totalSkipped} document requirements\x1b[0m`
      );
    }
    console.log(
      "\x1b[36m✓ Financing document requirements seeding completed\x1b[0m"
    );
  } catch (error) {
    await t.rollback();
    console.error(
      "\x1b[31m✗ Error seeding financing document requirements:\x1b[0m",
      error
    );
    throw error;
  }
};
