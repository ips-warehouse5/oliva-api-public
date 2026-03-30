import express from "express";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware } from "@/middlewares/auth";

import { ListingIdParamSchema } from "@/helpers/validationSchema/listing";
import {
  CreateListingSchema,
  OverrideListingLabelsSchema,
  UpdateListingClosingSchema,
  UpdateListingFeesSchema,
  UpdateListingFinancialsSchema,
  UpdateListingMediaSchema,
  UpdateListingSeoSchema,
  UpdateListingFundamentalsDetailsSchema,
  UpdateListingRelationsSchema,
  UpdateListingStatusSchema,
  DeleteListingMediaSchema,
  CheckSlugSchema
} from "@/helpers/validationSchema/admin/listing";
import {
  createListingController,
  getAllListingsController,
  overrideListingLabelsController,
  updateListingClosingController,
  updateListingFeesController,
  updateListingFinancialsController,
  updateListingMediaController,
  updateListingSeoController,
  updateListingFundamentalsDetailsController,
  updateListingRelationsController,
  updateListingStatusController,
  deleteListingMediaController,
  deleteListingController,
  checkSlugController,
  startFetchingBehomesController
} from "@/controllers/admin/listingController";
import { multerInterceptorConfigPropertyMediaUpload } from "@/utils/multerConfig";

const router = express.Router();

/**
 * endpoint:
 *   name: /admin/listings
 *   description: Create a new listing
 *   method: POST
 */
router.post(
  "/create",
  authMiddleware,
  validationMiddleware(CreateListingSchema),
  createListingController
);

router.put(
  "/:id/fundamentals",
  authMiddleware,
  multerInterceptorConfigPropertyMediaUpload,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingFundamentalsDetailsSchema),
  updateListingFundamentalsDetailsController
);
/**
 * endpoint:
 *   name: /admin/listings/{id}/media
 *   description: Upload or update listing media
 *   method: PUT
 */
router.put(
  "/:id/media",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingMediaSchema),
  updateListingMediaController
);

router.delete(
  "/:id/media",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(DeleteListingMediaSchema),
  deleteListingMediaController
);

/**
 * endpoint:
 *   name: /admin/listings/{id}/fees
 *   description: Set or update listing fees
 *   method: PUT
 */
router.put(
  "/:id/fees",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingFeesSchema),
  updateListingFeesController
);

/**
 * endpoint:
 *   name: /admin/listings/{id}/financials
 *   description: Set or update listing financial information
 *   method: PUT
 */
router.put(
  "/:id/financials",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingFinancialsSchema),
  updateListingFinancialsController
);
router.put(
  "/:id/relations",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingRelationsSchema),
  updateListingRelationsController
);



/**
 * endpoint:
 *   name: /admin/listings/{id}/closing
 *   description: Set deposit details
 *   method: PUT
 */
router.put(
  "/:id/closing",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingClosingSchema),
  updateListingClosingController
);

/**
 * endpoint:
 *   name: /admin/listings/{id}/seo
 *   description: Set SEO metadata
 *   method: PUT
 */
router.put(
  "/:id/seo",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingSeoSchema),
  updateListingSeoController
);

router.put(
  "/:id/update-status",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(UpdateListingStatusSchema),
  updateListingStatusController
);

/**
 * endpoint:
 *   name: /admin/listings/{id}/labels
 *   description: Override KPI labels
 *   method: PUT
 */
router.put(
  "/:id/labels",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  validationMiddleware(OverrideListingLabelsSchema),
  overrideListingLabelsController
);
router.delete(
  "/:id",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  deleteListingController
);

router.get(
  "/getAll",
  authMiddleware,
  getAllListingsController
)

router.post(
  "/check-slug",
  authMiddleware,
  validationMiddleware(CheckSlugSchema),
  checkSlugController
)

router.get(
  "/fetch-behomes",
  authMiddleware,
  startFetchingBehomesController
)

export default router;
