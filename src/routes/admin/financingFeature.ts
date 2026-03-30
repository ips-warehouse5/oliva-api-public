import { Router } from "express";
import {
  getAllFeaturesController,
  getFeatureByIdController,
  createFeatureController,
  updateFeatureController,
} from "@/controllers/admin/financingFeatureController";
import {
  FeatureIdParamSchema,
  CreateFeatureSchema,
  UpdateFeatureSchema,
} from "@/helpers/validationSchema/admin/financingFeature";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";

const router = Router();

router.get("/", authMiddleware, getAllFeaturesController);

router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(FeatureIdParamSchema, "params"),
  getFeatureByIdController
);

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateFeatureSchema),
  createFeatureController
);

router.patch(
  "/:id",
  authMiddleware,
  validationMiddleware(FeatureIdParamSchema, "params"),
  validationMiddleware(UpdateFeatureSchema),
  updateFeatureController
);

export default router;
