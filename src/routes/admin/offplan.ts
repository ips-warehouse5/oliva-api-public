import { Router } from "express";
import {
  updateOffPlanTimelineController,
  updateOffPlanProjectDetailsController,
  updateOffPlanPaymentPlanController,
  updateOffPlanSeoController,
  updateOffPlanMediaController,
  overrideOffPlanLabelsController,
} from "@/controllers/admin/offplanController";
import {
  OffPlanIdParamSchema,
  UpdateOffPlanTimelineSchema,
  UpdateOffPlanProjectDetailsSchema,
  UpdateOffPlanPaymentPlanSchema,
  UpdateOffPlanSeoSchema,
  UpdateOffPlanMediaSchema,
  OverrideOffPlanLabelsSchema,
} from "@/helpers/validationSchema/admin/offplan";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware } from "@/middlewares/auth";

const router = Router();

router.put(
  "/:id/timeline",
  authMiddleware,
  validationMiddleware(OffPlanIdParamSchema, "params"),
  validationMiddleware(UpdateOffPlanTimelineSchema),
  updateOffPlanTimelineController
);

router.put(
  "/:id/project",
  authMiddleware,
  validationMiddleware(OffPlanIdParamSchema, "params"),
  validationMiddleware(UpdateOffPlanProjectDetailsSchema),
  updateOffPlanProjectDetailsController
);

router.put(
  "/:id/payment-plan",
  authMiddleware,
  validationMiddleware(OffPlanIdParamSchema, "params"),
  validationMiddleware(UpdateOffPlanPaymentPlanSchema),
  updateOffPlanPaymentPlanController
);

router.put(
  "/:id/seo",
  authMiddleware,
  validationMiddleware(OffPlanIdParamSchema, "params"),
  validationMiddleware(UpdateOffPlanSeoSchema),
  updateOffPlanSeoController
);

router.put(
  "/:id/media",
  authMiddleware,
  validationMiddleware(OffPlanIdParamSchema, "params"),
  validationMiddleware(UpdateOffPlanMediaSchema),
  updateOffPlanMediaController
);

router.put(
  "/:id/labels",
  validationMiddleware(OffPlanIdParamSchema, "params"),
  validationMiddleware(OverrideOffPlanLabelsSchema),
  overrideOffPlanLabelsController
);

export default router;
