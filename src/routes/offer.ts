import { Router } from "express";

import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateOfferSchema,
  GetOfferSchema,
  ListOffersSchema,
  OfferIdParamSchema,
  UpdateOfferSchema,
} from "@/helpers/validationSchema/offer";
import {
  createOfferHandler,
  getOffer,
  listOffersHandler,
  updateOfferHandler,
} from "@/controllers/offerController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateOfferSchema),
  createOfferHandler
);
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(GetOfferSchema, "params"),
  getOffer
);
router.get(
  "/",
  authMiddleware,
  validationMiddleware(ListOffersSchema, "params"),
  listOffersHandler
);
router.put(
  "/:id",
  authMiddleware,
  validationMiddleware(OfferIdParamSchema, "params"),
  validationMiddleware(UpdateOfferSchema),
  updateOfferHandler
);

export default router;
