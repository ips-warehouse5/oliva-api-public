import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import {
  getCategoryTranslations,
  saveCategoryTranslations,
  getTypeTranslations,
  saveTypeTranslations,
  saveCategory,
  updateCategory,
} from "@/services/admin/financingTranslationService";

export const saveCategoryController = async (req: Request, res: Response) => {
  const data = await saveCategory(req.body);
  return generalResponse(
    res,
    data,
    "Category translations saved",
    "success",
    201
  );
};

export const updateCategoryController = async (req: Request, res: Response) => {
  const categoryId = req.params.id;
  const data = await updateCategory(categoryId, req.body.translations);
  return generalResponse(
    res,
    data,
    "Category translations updated",
    "success",
    200
  );
};

export const getCategoryTranslationsController = async (
  req: Request,
  res: Response
) => {
  const data = await getCategoryTranslations(req.params.id);
  return generalResponse(
    res,
    data,
    "Category translations fetched",
    "success",
    200
  );
};

export const saveCategoryTranslationsController = async (
  req: Request,
  res: Response
) => {
  const categoryId = req.params.id;
  const data = await saveCategoryTranslations(
    categoryId,
    req.body.translations
  );
  return generalResponse(
    res,
    data,
    "Category translations saved",
    "success",
    201
  );
};

export const getTypeTranslationsController = async (
  req: Request,
  res: Response
) => {
  const data = await getTypeTranslations(req.params.id);
  return generalResponse(
    res,
    data,
    "Type translations fetched",
    "success",
    200
  );
};

export const saveTypeTranslationsController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await saveTypeTranslations(req.body.translations);
    return generalResponse(
      res,
      data,
      "Type translations saved",
      "success",
      201
    );
  } catch (err: any) {
    console.error("Admin saveTypeTranslations error", err);
    return generalResponse(
      res,
      null,
      err.message || "Internal error",
      "error",
      500
    );
  }
};
