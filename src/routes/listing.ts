import express from "express";
import validationMiddleware from "@/middlewares/validations";
import {
  CommitCalculatorSessionParamsSchema,
  CommitCalculatorSessionSchema,
  CreateCalculatorSessionParamsSchema,
  CreateCalculatorSessionSchema,
  GetListingCalculatorQuerySchema,
  GetListingFinancialsSchema,
  GetListingLabelsQuerySchema,
  ListingIdParamSchema,
  PreviewCalculatorParamsSchema,
  PreviewCalculatorSchema,
  GetListingBySlugQuerySchema
} from "@/helpers/validationSchema/listing";
import { authMiddleware } from "@/middlewares/auth";
import {
  commitCalculatorSessionController,
  createCalculatorSessionController,
  getCalculatorForListing,
  getClosing,
  getFees,
  getFinancials,
  getLabels,
  getListing,
  getMedia,
  getPropertyCard,
  getSeo,
  previewCalculator,
  getFundamentalsDetails,
  getRelationsDetailsController,
  getFinancialsDetailsController,
  getListingBySlugController,
  getSimilarPropertiesController,
  getAllListingsController
} from "@/controllers/listingController";


const router = express.Router();
router.get(
  "/",
  getAllListingsController
);
router.get(
  "/by-slug",
  validationMiddleware(GetListingBySlugQuerySchema, "query"),
  getListingBySlugController
);
/**
 * endpoint:
 *   name: /listings/{id}
 *   description: Core listing details
 *   method: GET
 *   response: Listing { id, name, status, type, currency, locales_enabled }
 */
router.get(
  "/:id",
  validationMiddleware(ListingIdParamSchema, "params"),
  getListing
);

router.get(
  "/:id/similar",
  validationMiddleware(ListingIdParamSchema, "params"),
  getSimilarPropertiesController
);

/**
 * endpoint:
 *   name: /listings/{id}/fundamentals
 *   description: Listing fundamentals
 *   method: GET
 *   response: ListingFundamentals { id, name, status, type, currency, locales_enabled }
 */
router.get(
  "/:id/fundamentals",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getFundamentalsDetails
);

router.get(
  "/:id/relations",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getRelationsDetailsController
);


/**
 * endpoint:
 *   name: /listings/{id}/media
 *   description: Listing visuals
 *   method: GET
 *   response: ListingMedia { photos[], video_links[], floorplans[], investment_memo }
 */
router.get(
  "/:id/media",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getMedia
);

/**
 * endpoint:
 *   name: /listings/{id}/financials
 *   description: Investment KPIs
 *   method: GET
 *   response: ListingFinancials { gross_yield_pct, net_yield_pct, NOI, IRR_pct, ROI_pct, DSCR_ratio, LTV_pct, EMI_monthly, cash_flow, equity_multiple, vacancy_rate_pct, operating_expense_ratio_pct, effective_interest_rate_pct }
 */
router.get(
  "/:id/financials",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(GetListingFinancialsSchema, "query"),
  getFinancialsDetailsController
);

/**
 * endpoint:
 *   name: /listings/{id}/fees
 *   description: Cost breakdown
 *   method: GET
 *   response: ListingFees { title_fee, valuation_fee, mortgage_fee, brokerage_fee, service_charge, maintenance_fee, sinking_fund, insurance, VAT, corporate_tax, exit_fee, capital_gains_tax }
 */
router.get(
  "/:id/fees",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getFees
);

/**
 * endpoint:
 *   name: /listings/{id}/closing
 *   description: Deposit details
 *   method: GET
 *   response: ListingClosing { deposit_percent, deposit_amount }
 */
router.get(
  "/:id/closing",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getClosing
);

/**
 * endpoint:
 *   name: /listings/{id}/seo
 *   description: SEO metadata
 *   method: GET
 *   response: ListingSEO { slug, meta_title, meta_description, canonical_url, schema_json_ld }
 */
router.get(
  "/:id/seo",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getSeo
);

/**
 * endpoint:
 *   name: /listings/{id}/labels
 *   description: KPI performance tags derived from KPI values
 *   method: GET
 *   response: string[] (labels)
 */
router.get(
  "/:id/labels",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(GetListingLabelsQuerySchema, "query"),
  getLabels
);

/**
 * endpoint:
 *   name: /listings/{id}/card
 *   description: Complete property card data (listing, financials, type-specific details, media)
 *   method: GET
 *   response: PropertyCardData { listing, financials, project_details/resale_details, media }
 */
router.get(
  "/:id/card",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getPropertyCard
);

/**
 * endpoint:
 *   name: /listings/{id}/calculator
 *   description: Backend-calculated metrics for listing (latest session or template)
 *   method: GET
 *   response: CalculatorSession { input_json, output_json }
 */
router.get(
  "/:id/calculator",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(GetListingCalculatorQuerySchema, "query"),
  getCalculatorForListing
);

export default router;

/**
 * Missing POST endpoints (previously placed after export) — added here with comments
 *
 * endpoint:
 *   name: /listings/{id}/calculator
 *   description: Create an ad-hoc calculator session for a listing
 *   method: POST
 *   auth: required
 *   validation: CreateCalculatorSessionSchema (params.id UUID, body.input_json required)
 *   response: 201 CalculatorSession record
 */
router.post(
  "/:id/calculator",
  authMiddleware,
  validationMiddleware(CreateCalculatorSessionParamsSchema, "params"),
  validationMiddleware(CreateCalculatorSessionSchema),
  createCalculatorSessionController
);

/**
 * endpoint:
 *   name: /listings/{id}/calculator/{sessionId}/commit
 *   description: Commit an existing calculator session; persists financials and generates labels
 *   method: POST
 *   auth: required (RBAC: commit permission)
 *   validation: CommitCalculatorSessionSchema (params.id UUID, params.sessionId UUID)
 *   transaction: controller should start DB transaction and pass into service
 *   response: 201 ListingFinancials (persisted KPIs) and labels side-effect
 */
router.post(
  "/:id/calculator/:sessionId/commit",
  authMiddleware,
  validationMiddleware(CommitCalculatorSessionParamsSchema, "params"),
  validationMiddleware(CommitCalculatorSessionSchema),
  commitCalculatorSessionController
);

/**
 * endpoint:
 *   name: /listings/{id}/calculator/preview
 *   description: Run calculation engine on provided inputs without persisting (UI preview)
 *   method: POST
 *   auth: required or optional depending on your policy (kept auth required here to match original)
 *   validation: PreviewCalculatorSchema (body.input_json optional)
 *   response: 200 ListingFinancials-like payload (calculation_version should indicate preview)
 */
router.post(
  "/:id/calculator/preview",
  authMiddleware,
  validationMiddleware(PreviewCalculatorParamsSchema, "params"),
  validationMiddleware(PreviewCalculatorSchema),
  previewCalculator
);

