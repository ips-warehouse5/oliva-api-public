import {
  createEmploymentStatus,
  deleteEmploymentStatus,
  getAllEmploymentStatuses,
  getEmploymentStatusById,
  updateEmploymentStatus,
  addEmploymentStatusToLenderProduct,
  removeEmploymentStatusFromLenderProduct,
} from "@/controllers/employmentStatusController";
import {
  CreateEmploymentStatusSchema,
  GetAllEmploymentStatusesSchema,
  GetEmploymentStatusByIdSchema,
  UpdateEmploymentStatusSchema,
  AddEmploymentStatusToLenderProductSchema,
  RemoveEmploymentStatusFromLenderProductSchema,
} from "@/helpers/validationSchema/employmentStatusValidation";
import validationMiddleware from "@/middlewares/validations";
import express, { Router } from "express";

const router: Router = express.Router();

// POST /api/admin-employment-status - Create a new employment status
router.post(
  "/",
  validationMiddleware(CreateEmploymentStatusSchema, "body"),
  createEmploymentStatus
);

// GET /api/admin-employment-status - Get all employment statuses with pagination
router.get(
  "/",
  validationMiddleware(GetAllEmploymentStatusesSchema, "query"),
  getAllEmploymentStatuses
);

// GET /api/admin-employment-status/:id - Get employment status by ID
router.get(
  "/:id",
  validationMiddleware(GetEmploymentStatusByIdSchema, "params"),
  getEmploymentStatusById
);

// PUT /api/admin-employment-status/:id - Update employment status
router.put(
  "/:id",
  validationMiddleware(GetEmploymentStatusByIdSchema, "params"),
  validationMiddleware(UpdateEmploymentStatusSchema, "body"),
  updateEmploymentStatus
);

// DELETE /api/admin-employment-status/:id - Delete employment status (soft delete)
router.delete(
  "/:id",
  validationMiddleware(GetEmploymentStatusByIdSchema, "params"),
  deleteEmploymentStatus
);

// POST /api/admin-employment-status/lender-product/add - Add employment status to lender product
router.post(
  "/lender-product/add",
  validationMiddleware(AddEmploymentStatusToLenderProductSchema, "body"),
  addEmploymentStatusToLenderProduct
);

// DELETE /api/admin-employment-status/lender-product/remove - Remove employment status from lender product
router.delete(
  "/lender-product/remove",
  validationMiddleware(RemoveEmploymentStatusFromLenderProductSchema, "body"),
  removeEmploymentStatusFromLenderProduct
);

export default router;