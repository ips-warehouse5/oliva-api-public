import express from "express";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateUnitsBodySchema,
  CreateUnitsParamsSchema,
  ListingIdParamSchema,
  ListingUnitParamsSchema,
} from "@/helpers/validationSchema/listing";
import {
  createUnitsController,
  getPaymentPlansController,
  getProjectController,
  getTimelineController,
  getUnitByIdController,
  getUnitsController,
} from "@/controllers/offplanController";
import { getDescriptionController } from "@/controllers/resaleController";
import { authMiddleware } from "@/middlewares/auth";

const router = express.Router();

/**
 * GET /offplan-listings/{id}/project
 */
router.get(
  "/:id/project",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getProjectController
);

/**
 * GET /offplan-listings/{id}/timeline
 */
router.get(
  "/:id/timeline",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getTimelineController
);

/**
 * GET /offplan-listings/{id}/units
 */
router.get(
  "/:id/units",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getUnitsController
);

/**
 * GET /offplan-listings/{id}/payment-plan
 */
router.get(
  "/:id/payment-plan",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getPaymentPlansController
);

/**
 * GET /offplan-listings/{id}/description
 */
router.get(
  "/:id/description",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getDescriptionController
);

/**
 * POST /offplan-listings/:id/units/
 * Create a unit by project (listing) id
 */

router.post(
  "/:id/units",
  authMiddleware,
  validationMiddleware(CreateUnitsParamsSchema, "params"),
  validationMiddleware(CreateUnitsBodySchema),
  createUnitsController
);

/**
 * GET /offplan-listings/:id/units/:unitId
 * Fetch a single unit by project (listing) id and unit id
 */

router.get(
  "/:id/units/:unitId",
  validationMiddleware(ListingUnitParamsSchema, "params"),
  getUnitByIdController
);

export default router;
