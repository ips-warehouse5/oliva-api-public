import express, { Router } from "express";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  getDocumentTypesController,
  getDocumentTypeByIdController,
  createDocumentTypeController,
  updateDocumentTypeController,
  deleteDocumentTypeController,
  getDocumentRequirementsController,
  createDocumentRequirementController,
  bulkCreateDocumentRequirementsController,
  updateDocumentRequirementController,
  deleteDocumentRequirementController,
} from "@/controllers/financingDocumentAdminController";
import {
  CreateDocumentTypeSchema,
  UpdateDocumentTypeSchema,
  CreateDocumentRequirementSchema,
  UpdateDocumentRequirementSchema,
  BulkCreateDocumentRequirementsSchema,
} from "@/helpers/validationSchema/financingDocumentValidation";

const router: Router = express.Router();

// ========== DOCUMENT TYPES ROUTES ==========

// GET /api/v1/admin/financing/document-types - Get all document types
router.get(
  "/document-types",
  authMiddleware,
  getDocumentTypesController
);

// GET /api/v1/admin/financing/document-types/:id - Get document type by ID
router.get(
  "/document-types/:id",
  authMiddleware,
  getDocumentTypeByIdController
);

// POST /api/v1/admin/financing/document-types - Create document type
router.post(
  "/document-types",
  authMiddleware,
  validationMiddleware(CreateDocumentTypeSchema, "body"),
  createDocumentTypeController
);

// PATCH /api/v1/admin/financing/document-types/:id - Update document type
router.patch(
  "/document-types/:id",
  authMiddleware,
  validationMiddleware(UpdateDocumentTypeSchema, "body"),
  updateDocumentTypeController
);

// DELETE /api/v1/admin/financing/document-types/:id - Delete document type
router.delete(
  "/document-types/:id",
  authMiddleware,
  deleteDocumentTypeController
);

// ========== DOCUMENT REQUIREMENTS ROUTES ==========

// GET /api/v1/admin/financing/document-requirements - Get all document requirements
router.get(
  "/document-requirements",
  authMiddleware,
  getDocumentRequirementsController
);

// POST /api/v1/admin/financing/document-requirements - Create document requirement
router.post(
  "/document-requirements",
  authMiddleware,
  validationMiddleware(CreateDocumentRequirementSchema, "body"),
  createDocumentRequirementController
);

// POST /api/v1/admin/financing/document-requirements/bulk - Bulk create document requirements
router.post(
  "/document-requirements/bulk",
  authMiddleware,
  validationMiddleware(BulkCreateDocumentRequirementsSchema, "body"),
  bulkCreateDocumentRequirementsController
);

// PATCH /api/v1/admin/financing/document-requirements/:id - Update document requirement
router.patch(
  "/document-requirements/:id",
  authMiddleware,
  validationMiddleware(UpdateDocumentRequirementSchema, "body"),
  updateDocumentRequirementController
);

// DELETE /api/v1/admin/financing/document-requirements/:id - Delete document requirement
router.delete(
  "/document-requirements/:id",
  authMiddleware,
  deleteDocumentRequirementController
);

export default router;
