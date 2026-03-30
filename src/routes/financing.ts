import express, { Router } from "express";
import {
  compare,
  estimate,
  getFinancingOptions,
  getFinancingTypesByCategory,
  getMeta,
  calculateSingleProductController,
  getDocumentsByEmploymentStatusWithTranslationsController,
} from "../controllers/financingController";
import { authMiddleware, optionalAuthMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateFinancingRequestSchema,
  GetFinancingRequestSchema,
  GetUserApplicationsSchema,
  UpdateFinancingRequestStatusSchema,
} from "@/helpers/validationSchema/financingRequestValidation";
import {
  financingRecommendationSchema,
  singleProductCalculationSchema,
} from "@/helpers/validationSchema/financingCalculationValidation";
import {
  createFinancingRequestController,
  deleteFinancingRequestController,
  getFinancingRequestController,
  getUserFinancingRequestsController,
  submitFinancingRequestController,
  updateFinancingRequestController,
  getRequiredDocumentsController,
} from "@/controllers/financingRequestController";
import {
  uploadApplicationDocumentController,
  removeApplicationDocumentController,
  getApplicationDocumentsController,
} from "@/controllers/applicationDocumentsController";
import { uploadStandaloneDocumentController } from "@/controllers/financingApplicationController";
import {
  UploadApplicationDocumentSchema,
  UploadStandaloneDocumentSchema,
  ApplicationIdParamSchema,
  DocumentIdParamSchema,
} from "@/helpers/validationSchema/applicationDocumentsValidation";
import { multerInterceptorConfigDocument } from "@/utils/multerConfig";

const router: Router = express.Router();

// Get Financing Options (FOR THE FIRST SCREEN - Financing Options)
router.get("/categories", getFinancingOptions);

// Get Meta
router.get("/meta", getMeta);

//Get Recommendations API based on User Form Data
router.post(
  "/recommend",
  optionalAuthMiddleware,
  validationMiddleware(financingRecommendationSchema, "body"),
  estimate
);

// Calculate single product details with fees
router.post(
  "/calculate-product",
  optionalAuthMiddleware,
  validationMiddleware(singleProductCalculationSchema, "body"),
  calculateSingleProductController
);

router.post("/compare", optionalAuthMiddleware, compare);

// Get Financing Types By Category
router.get("/categories/:categorySlug/types", getFinancingTypesByCategory);

// ========== FINANCING REQUEST ROUTES (Auth Required) ==========

/**
 * @route GET /api/financing/employment-status/:employmentStatusId/financing-type/:financingTypeId
 * @description Get list of document requirements by employment status and financing type with translations
 * @access Private
 */
router.get(
  "/employment-status/:employmentStatusId/financing-type/:financingTypeId",
  authMiddleware,
  getDocumentsByEmploymentStatusWithTranslationsController
);

// GET /api/v1/financing/documents/requirements - Get required documents for financing type
router.get(
  "/documents/requirements",
  // authMiddleware,
  getRequiredDocumentsController
);

// POST /api/v1/financing/requests - Create a new financing application
router.post(
  "/requests",
  authMiddleware,
  validationMiddleware(CreateFinancingRequestSchema, "body"),
  createFinancingRequestController
);

// GET /api/v1/financing/requests - Get all user's financing applications
router.get(
  "/requests",
  authMiddleware,
  validationMiddleware(GetUserApplicationsSchema, "query"),
  getUserFinancingRequestsController
);

// GET /api/v1/financing/requests/:id - Get a specific financing application
router.get(
  "/requests/:id",
  authMiddleware,
  validationMiddleware(GetFinancingRequestSchema, "params"),
  getFinancingRequestController
);

// POST /api/v1/financing/requests/:id/submit - Submit a financing application
router.post(
  "/requests/:id/submit",
  authMiddleware,
  validationMiddleware(GetFinancingRequestSchema, "params"),
  submitFinancingRequestController
);

// PATCH /api/v1/financing/requests/:id - Update financing application status
router.patch(
  "/requests/:id",
  authMiddleware,
  validationMiddleware(GetFinancingRequestSchema, "params"),
  validationMiddleware(UpdateFinancingRequestStatusSchema, "body"),
  updateFinancingRequestController
);

// DELETE /api/v1/financing/requests/:id - Delete a financing application
router.delete(
  "/requests/:id",
  authMiddleware,
  validationMiddleware(GetFinancingRequestSchema, "params"),
  deleteFinancingRequestController
);

// ========== APPLICATION DOCUMENTS ROUTES (Auth Required) ==========

// POST /api/v1/financing/documents/upload - Upload a document without application ID (standalone)
router.post(
  "/documents/upload",
  authMiddleware,
  multerInterceptorConfigDocument(["application/pdf", "image/jpg", "image/jpeg", "image/png"], 10),
  validationMiddleware(UploadStandaloneDocumentSchema, "body"),
  uploadStandaloneDocumentController
);

// POST /api/v1/financing/requests/:applicationId/documents - Upload a document
router.post(
  "/requests/:applicationId/documents",
  // authMiddleware,
  multerInterceptorConfigDocument(["application/pdf", "image/jpg", "image/jpeg", "image/png"], 10),
  validationMiddleware(ApplicationIdParamSchema, "params"),
  validationMiddleware(UploadApplicationDocumentSchema, "body"),
  uploadApplicationDocumentController
);

// GET /api/v1/financing/requests/:applicationId/documents - Get all documents for an application
router.get(
  "/requests/:applicationId/documents",
  authMiddleware,
  validationMiddleware(ApplicationIdParamSchema, "params"),
  getApplicationDocumentsController
);

// DELETE /api/v1/financing/requests/:applicationId/documents/:documentId - Remove a document
router.delete(
  "/requests/:applicationId/documents/:documentId",
  authMiddleware,
  validationMiddleware(DocumentIdParamSchema, "params"),
  removeApplicationDocumentController
);

export default router;
