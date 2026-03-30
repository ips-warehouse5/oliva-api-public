import { Router } from "express";
import {
  getAllRecommendationsController,
  getRecommendationByIdController,
  createRecommendationController,
  updateRecommendationController,
  deleteRecommendationController,
} from "@/controllers/admin/financingRecommendationController";
import {
  RecommendationIdParamSchema,
  CreateRecommendationSchema,
  UpdateRecommendationSchema,
} from "@/helpers/validationSchema/admin/financingRecommendation";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";

const router = Router();

router.get("/", authMiddleware, getAllRecommendationsController);
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(RecommendationIdParamSchema, "params"),
  getRecommendationByIdController
);
router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateRecommendationSchema),
  createRecommendationController
);
router.patch(
  "/:id",
  authMiddleware,
  validationMiddleware(RecommendationIdParamSchema, "params"),
  validationMiddleware(UpdateRecommendationSchema),
  updateRecommendationController
);
router.delete(
  "/:id",
  authMiddleware,
  validationMiddleware(RecommendationIdParamSchema, "params"),
  deleteRecommendationController
);

export default router;
