import { Router } from "express";
import {
  updateResaleDetailsController,
  updateResaleSeoController,
  updateResaleMediaController,
  overrideResaleLabelsController,
} from "@/controllers/admin/resaleController";
import {
  ResaleIdParamSchema,
  UpdateResaleDetailsSchema,
  UpdateResaleSeoSchema,
  UpdateResaleMediaSchema,
  OverrideResaleLabelsSchema,
} from "@/helpers/validationSchema/admin/resale";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware } from "@/middlewares/auth";

const router = Router();

router.put(
  "/:id/details",
  authMiddleware,
  validationMiddleware(ResaleIdParamSchema, "params"),
  validationMiddleware(UpdateResaleDetailsSchema),
  updateResaleDetailsController
);

router.put(
  "/:id/seo",
  authMiddleware,
  validationMiddleware(ResaleIdParamSchema, "params"),
  validationMiddleware(UpdateResaleSeoSchema),
  updateResaleSeoController
);

router.put(
  "/:id/media",
  authMiddleware,
  validationMiddleware(ResaleIdParamSchema, "params"),
  validationMiddleware(UpdateResaleMediaSchema),
  updateResaleMediaController
);

router.put(
  "/:id/labels",
  authMiddleware,
  validationMiddleware(ResaleIdParamSchema, "params"),
  validationMiddleware(OverrideResaleLabelsSchema),
  overrideResaleLabelsController
);

export default router;
