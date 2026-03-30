import express from "express";
import validationMiddleware from "@/middlewares/validations";
import { ListingIdParamSchema } from "@/helpers/validationSchema/listing";
import {
  getCompsController,
  getDeepDiveController,
  getMarketController,
} from "@/controllers/neighborhoodController";
import { authMiddleware } from "@/middlewares/auth";

const router = express.Router();

router.get(
  "/:id/market",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getMarketController
);
router.get(
  "/:id/comps",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getCompsController
);
router.get(
  "/:id/deep-dive",
  authMiddleware,
  validationMiddleware(ListingIdParamSchema, "params"),
  getDeepDiveController
);

export default router;
