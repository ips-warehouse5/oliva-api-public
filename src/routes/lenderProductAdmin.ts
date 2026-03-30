import express, { Router } from "express";
import {
  createLenderProduct,
  getAllLenderProducts,
  getLenderProductById,
  updateLenderProduct,
  deleteLenderProduct,
  getLenderProductsByLender,
  bulkCreateLenderProducts,
} from "../controllers/lenderProductAdminController";
import {
  CreateLenderProductSchema,
  UpdateLenderProductSchema,
  GetLenderProductByIdSchema,
  GetAllLenderProductsSchema,
  GetLenderProductsByLenderSchema,
  BulkCreateLenderProductsSchema,
} from "../helpers/validationSchema/lenderProductValidation";
import validationMiddleware from "@/middlewares/validations";

const router: Router = express.Router();

// POST /api/admin-lender-products - Create a new lender product
router.post(
  "/",
  validationMiddleware(CreateLenderProductSchema),
  createLenderProduct
);

// POST /api/admin-lender-products/bulk - Bulk create lender products
router.post(
  "/bulk",
  validationMiddleware(BulkCreateLenderProductsSchema),
  bulkCreateLenderProducts
);

// GET /api/admin-lender-products - Get all lender products with optional filters and pagination
router.get(
  "/",
  validationMiddleware(GetAllLenderProductsSchema, "query"),
  getAllLenderProducts
);

// GET /api/admin-lender-products/by-lender/:lender_id - Get lender products by lender
router.get(
  "/by-lender/:lender_id",
  validationMiddleware(GetLenderProductsByLenderSchema, "params"),
  getLenderProductsByLender
);

// GET /api/admin-lender-products/:id - Get lender product by ID
router.get(
  "/:id",
  validationMiddleware(GetLenderProductByIdSchema, "params"),
  getLenderProductById
);

// PUT /api/admin-lender-products/:id - Update lender product
router.put(
  "/:id",
  validationMiddleware(GetLenderProductByIdSchema, "params"),
  validationMiddleware(UpdateLenderProductSchema),
  updateLenderProduct
);

// DELETE /api/admin-lender-products/:id - Delete lender product
router.delete(
  "/:id",
  validationMiddleware(GetLenderProductByIdSchema, "params"),
  deleteLenderProduct
);

export default router;