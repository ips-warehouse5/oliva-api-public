import { Router } from "express";
import {
  getCategoryTranslationsController,
  saveCategoryTranslationsController,
  getTypeTranslationsController,
  saveTypeTranslationsController,
  updateCategoryController,
  saveCategoryController,
} from "@/controllers/admin/financingTranslationController";
import {
  CategoryIdParamSchema,
  TypeIdParamSchema,
  SaveTranslationsSchema,
  CreateFinancingCategorySchema,
  UpdateFinancingCategorySchema,
} from "@/helpers/validationSchema/admin/financingTranslation";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";

const router = Router();

// Fincaning Category
router.post(
  "/categories",
  authMiddleware,
  validationMiddleware(CreateFinancingCategorySchema),
  saveCategoryController
);

router.patch(
  "/categories/:id",
  authMiddleware,
  validationMiddleware(UpdateFinancingCategorySchema),
  updateCategoryController
);

// Category translations
router.get(
  "/categories/:id/translations",
  authMiddleware,
  validationMiddleware(CategoryIdParamSchema, "params"),
  getCategoryTranslationsController
);

router.post(
  "/categories/:id/translations",
  authMiddleware,
  validationMiddleware(CategoryIdParamSchema, "params"),
  validationMiddleware(SaveTranslationsSchema),
  saveCategoryTranslationsController
);

// Type translations
router.get(
  "/types/:id/translations",
  authMiddleware,
  validationMiddleware(TypeIdParamSchema, "params"),
  getTypeTranslationsController
);

router.post(
  "/types/:id/translations",
  authMiddleware,
  validationMiddleware(TypeIdParamSchema, "params"),
  validationMiddleware(SaveTranslationsSchema),
  saveTypeTranslationsController
);

export default router;
