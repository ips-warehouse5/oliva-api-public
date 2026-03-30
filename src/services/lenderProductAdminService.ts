import {
  createLenderProduct,
  findOneLenderProduct,
  updateLenderProduct,
  lenderProductsFindAndCountAll,
  findLenderProductWithTranslations,
  findAllLenderProductsWithTranslations,
  findLenderProductsByLender,
} from "../repositories/LenderProductsRepository";
import {
  createLenderProductLang,
  findOneLenderProductLang,
  updateLenderProductLang,
} from "../repositories/LenderProductsLangRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";
import { db } from "../models";

interface CreateLenderProductData {
  lender_id: string;
  financing_type_id?: string;
  product_code?: string;
  term_months?: number;
  rate_type: "fixed" | "variable" | "mixed";
  headline_range_min_pct?: number;
  headline_range_max_pct?: number;
  min_downpayment_pct?: number;
  max_ltv_pct?: number;
  early_settlement_rules?: any;
  is_active?: boolean;

  translations?: Array<{
    lang_code: string;
    name?: string;
    description?: string;
  }>;
}

interface UpdateLenderProductData {
  lender_id?: string;
  financing_type_id?: string;
  product_code?: string;
  term_months?: number;
  rate_type?: "fixed" | "variable" | "mixed";
  headline_range_min_pct?: number;
  headline_range_max_pct?: number;
  min_downpayment_pct?: number;
  max_ltv_pct?: number;
  early_settlement_rules?: any;
  is_active?: boolean;

  translations?: Array<{
    lang_code: string;
    name?: string;
    description?: string;
  }>;
}

export const createLenderProductService = async (
  data: CreateLenderProductData
) => {
  try {
    const productData: any = {
      lender_id: data.lender_id,
      financing_type_id: data.financing_type_id || null,
      product_code: data.product_code || null,
      term_months: data.term_months || null,
      rate_type: data.rate_type,
      headline_range_min_pct: data.headline_range_min_pct || null,
      headline_range_max_pct: data.headline_range_max_pct || null,
      min_downpayment_pct: data.min_downpayment_pct || null,
      max_ltv_pct: data.max_ltv_pct || null,
      early_settlement_rules: data.early_settlement_rules || null,
      is_active: data.is_active !== undefined ? data.is_active : true,
    };
    console.log("|| productData", productData);
    const lenderProduct = await createLenderProduct(productData);
    console.log("|| lenderProduct", lenderProduct);

    // Handle translations if provided
    if (data.translations && data.translations.length > 0) {
      const translationPromises = data.translations.map(async (translation) => {
        // Look up language by code
        const language = await findOneLanguage({
          where: {
            code: translation.lang_code,
            is_active: true,
            deleted_at: null
          }
        });

        if (!language) {
          throw new Error(`Language with code '${translation.lang_code}' not found`);
        }

        return createLenderProductLang({
          lender_product_id: lenderProduct.id,
          lang_id: language.id,
          marketing_title: translation.name || null,
          marketing_bullets: translation.description ? [translation.description] : null,
        });
      });
      await Promise.all(translationPromises);
    }

    return await findLenderProductWithTranslations(lenderProduct.id);
  } catch (error) {
    throw error;
  }
};

export const getAllLenderProductsService = async (
  languageCode?: string,
  page?: number,
  limit?: number,
  filters?: {
    lender_id?: string;
    financing_type_id?: string;
    is_active?: boolean;
  }
) => {
  try {
    if (page && limit) {
      const offset = (page - 1) * limit;
      const includeOptions: any = [
        {
          model: db.LenderProductsLang,
          as: "translations",
          include: [
            {
              model: db.Language,
              as: "language",
            },
          ],
        },
        {
          model: db.Lenders,
          as: "lender",
        },
        {
          model: db.FinancingTypes,
          as: "financing_type",
        },
      ];

      if (languageCode) {
        includeOptions[0].where = {
          "$translations.language.code$": languageCode,
          "$translations.language.is_active$": true,
          "$translations.language.deleted_at$": null,
        };
      }

      const whereOptions: any = { deleted_at: null };

      if (filters) {
        if (filters.lender_id) whereOptions.lender_id = filters.lender_id;
        if (filters.financing_type_id)
          whereOptions.financing_type_id = filters.financing_type_id;
        if (filters.is_active !== undefined)
          whereOptions.is_active = filters.is_active;
      }

      const result = await lenderProductsFindAndCountAll({
        where: whereOptions,
        limit,
        offset,
        include: includeOptions,
        order: [["created_at", "DESC"]],
      });

      return {
        products: result.rows,
        pagination: {
          total: result.count,
          page,
          limit,
          totalPages: Math.ceil(result.count / limit),
        },
      };
    }

    return await findAllLenderProductsWithTranslations(
      languageCode,
      filters?.lender_id,
      filters?.financing_type_id
    );
  } catch (error) {
    throw error;
  }
};

export const getLenderProductByIdService = async (
  id: string,
  languageCode?: string
) => {
  try {
    const lenderProduct = await findLenderProductWithTranslations(
      id,
      languageCode
    );

    if (!lenderProduct) {
      throw new Error("Lender product not found");
    }

    return lenderProduct;
  } catch (error) {
    throw error;
  }
};

export const updateLenderProductService = async (
  id: string,
  data: UpdateLenderProductData
) => {
  try {
    const existingProduct = await findOneLenderProduct({
      where: { id, deleted_at: null },
    });

    if (!existingProduct) {
      throw new Error("Lender product not found");
    }

    const updateData: any = {};

    if (data.lender_id !== undefined) updateData.lender_id = data.lender_id;
    if (data.financing_type_id !== undefined)
      updateData.financing_type_id = data.financing_type_id;
    if (data.product_code !== undefined)
      updateData.product_code = data.product_code;
    if (data.term_months !== undefined)
      updateData.term_months = data.term_months;
    if (data.rate_type !== undefined) updateData.rate_type = data.rate_type;
    if (data.headline_range_min_pct !== undefined)
      updateData.headline_range_min_pct = data.headline_range_min_pct;
    if (data.headline_range_max_pct !== undefined)
      updateData.headline_range_max_pct = data.headline_range_max_pct;
    if (data.min_downpayment_pct !== undefined)
      updateData.min_downpayment_pct = data.min_downpayment_pct;
    if (data.max_ltv_pct !== undefined)
      updateData.max_ltv_pct = data.max_ltv_pct;
    if (data.early_settlement_rules !== undefined)
      updateData.early_settlement_rules = data.early_settlement_rules;
    if (data.is_active !== undefined) updateData.is_active = data.is_active;

    if (Object.keys(updateData).length > 0) {
      await updateLenderProduct(updateData, {
        where: { id },
      });
    }

    // Handle translations update
    if (data.translations && data.translations.length > 0) {
      const updatePromises = data.translations.map(async (translation) => {
        // Look up language by code
        const language = await findOneLanguage({
          where: {
            code: translation.lang_code,
            is_active: true,
            deleted_at: null
          }
        });

        if (!language) {
          throw new Error(`Language with code '${translation.lang_code}' not found`);
        }

        const existingTranslation = await findOneLenderProductLang({
          where: {
            lender_product_id: id,
            lang_id: language.id,
            deleted_at: null,
          },
        });

        if (existingTranslation) {
          return updateLenderProductLang(
            {
              marketing_title: translation.name || null,
              marketing_bullets: translation.description ? [translation.description] : null,
            },
            {
              where: {
                lender_product_id: id,
                lang_id: language.id,
              },
            }
          );
        } else {
          return createLenderProductLang({
            lender_product_id: id,
            lang_id: language.id,
            marketing_title: translation.name || null,
            marketing_bullets: translation.description ? [translation.description] : null,
          });
        }
      });

      await Promise.all(updatePromises);
    }

    return await findLenderProductWithTranslations(id);
  } catch (error) {
    throw error;
  }
};

export const deleteLenderProductService = async (id: string) => {
  try {
    const existingProduct = await findOneLenderProduct({
      where: { id, deleted_at: null },
    });

    if (!existingProduct) {
      throw new Error("Lender product not found");
    }

    // Soft delete the product
    await updateLenderProduct({ deleted_at: new Date() }, { where: { id } });

    // Soft delete related translations
    await updateLenderProductLang(
      { deleted_at: new Date() },
      { where: { lender_product_id: id } }
    );

    return { message: "Lender product deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const getLenderProductsByLenderService = async (
  lenderId: string,
  languageCode?: string
) => {
  try {
    const products = await findLenderProductsByLender(lenderId, languageCode);
    return products;
  } catch (error) {
    throw error;
  }
};

export const bulkCreateLenderProductsService = async (
  products: CreateLenderProductData[]
) => {
  try {
    const createdProducts = [];

    for (const productData of products) {
      const product = await createLenderProductService(productData);
      createdProducts.push(product);
    }

    return {
      message: `${createdProducts.length} lender products created successfully`,
      products: createdProducts,
    };
  } catch (error) {
    throw error;
  }
};
