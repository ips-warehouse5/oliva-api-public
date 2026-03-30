import express, { Router } from "express";
import {
  getAllAdvisorsController,
  getAdvisorByIdController,
  createAdvisorController,
  updateAdvisorController,
  deleteAdvisorController,
  assignFinancingTypeController,
  removeFinancingTypeController,
  bulkAssignFinancingTypesController,
} from "../controllers/advisorAdminController";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  createAdvisorSchema,
  updateAdvisorSchema,
  getAdvisorByIdSchema,
  deleteAdvisorSchema,
  getAllAdvisorsSchema,
  assignFinancingTypeSchema,
  removeFinancingTypeSchema,
  bulkAssignFinancingTypesSchema,
} from "@/helpers/validationSchema/advisorAdminValidation";

const router: Router = express.Router();

// ========== ADVISOR CRUD ROUTES ==========

// GET /api/v1/admin/advisors - Get all advisors with pagination
router.get(
  "/",
  authMiddleware,
  validationMiddleware(getAllAdvisorsSchema, "query"),
  getAllAdvisorsController
);

// GET /api/v1/admin/advisors/:id - Get advisor by ID
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(getAdvisorByIdSchema, "params"),
  getAdvisorByIdController
);

// POST /api/v1/admin/advisors - Create new advisor
router.post(
  "/",
  authMiddleware,
  validationMiddleware(createAdvisorSchema, "body"),
  createAdvisorController
);

// PUT /api/v1/admin/advisors/:id - Update advisor
router.put(
  "/:id",
  authMiddleware,
  validationMiddleware(getAdvisorByIdSchema, "params"),
  validationMiddleware(updateAdvisorSchema, "body"),
  updateAdvisorController
);

// DELETE /api/v1/admin/advisors/:id - Delete advisor
router.delete(
  "/:id",
  authMiddleware,
  validationMiddleware(deleteAdvisorSchema, "params"),
  deleteAdvisorController
);

// ========== ADVISOR FINANCING TYPE MANAGEMENT ROUTES ==========

// POST /api/v1/admin/advisors/assign-financing-type - Assign financing type to advisor
router.post(
  "/assign-financing-type",
  authMiddleware,
  validationMiddleware(assignFinancingTypeSchema, "body"),
  assignFinancingTypeController
);

// DELETE /api/v1/admin/advisors/remove-financing-type - Remove financing type from advisor
router.delete(
  "/remove-financing-type",
  authMiddleware,
  validationMiddleware(removeFinancingTypeSchema, "body"),
  removeFinancingTypeController
);

// POST /api/v1/admin/advisors/bulk-assign-financing-types - Bulk assign financing types
router.post(
  "/bulk-assign-financing-types",
  authMiddleware,
  validationMiddleware(bulkAssignFinancingTypesSchema, "body"),
  bulkAssignFinancingTypesController
);

export default router;
