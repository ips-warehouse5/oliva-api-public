import { createError } from "@/helpers/common";
import {
  createFinancingCategory,
  findOneFinancingCategory,
  updateFinancingCategory,
} from "@/repositories/FinancingCategoriesRepository";
import {
  findAllFinancingCategoryLang,
  createFinancingCategoryLang,
} from "@/repositories/FinancingCategoryLangRepository";
import {
  createFinancingTypeLang,
  findAllFinancingTypeLang,
} from "@/repositories/FinancingTypeLangRepository";

export const getCategoryTranslations = async (
  financing_category_id: string
) => {
  return findAllFinancingCategoryLang({ where: { financing_category_id } });
};

export const saveCategoryTranslations = async (
  categoryId: string,
  rows: any[]
) => {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return Promise.all(
    rows.map((r) =>
      createFinancingCategoryLang({
        financing_category_id: categoryId,
        lang_id: r.lang_id,
        title: r.title,
      })
    )
  );
};

export const getTypeTranslations = async (type_id: string) => {
  return findAllFinancingTypeLang({ where: { financing_type_id: type_id } });
};

export const saveTypeTranslations = async (rows: any[]) => {
  return createFinancingTypeLang(rows);
};

export const saveCategory = async (rows: any) => {
  return createFinancingCategory(rows);
};

export const updateCategory = async (category_id: string, rows: any) => {
  const category = await findOneFinancingCategory({
    where: { id: category_id },
  });
  if (!category) {
    throw createError(
      "Category with ID does not exists",
      "CATEGORY DOES NOT EXISTS",
      409
    );
  }
  return updateFinancingCategory(rows, { where: { id: category_id } });
};
