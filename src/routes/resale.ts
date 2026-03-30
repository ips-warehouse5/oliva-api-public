// src/routes/resale.router.ts
import express from "express";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware } from "@/middlewares/auth";
import {
  getAddressController,
  getDescriptionController,
  getSpecsController,
} from "@/controllers/resaleController";
import { ListingIdParamSchema } from "@/helpers/validationSchema/listing";

const router = express.Router();

/**
 * GET /resale-listings/{id}/address
 */
router.get(
  "/:id/address",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getAddressController
);

/**
 * GET /resale-listings/{id}/specs
 */

router.get(
  "/:id/specs",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getSpecsController
);

/**
 * GET /resale-listings/{id}/description
 */
router.get(
  "/:id/description",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getDescriptionController
);

export default router;
