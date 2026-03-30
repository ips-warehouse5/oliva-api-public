import {
  createFinancingCategory,
  findOneFinancingCategory,
  findAllFinancingCategories,
  updateFinancingCategory,
  financingCategoriesFindAndCountAll,
} from "../repositories/FinancingCategoriesRepository";
import {
  createFinancingCategoryLang,
  findOneFinancingCategoryLang,
  updateFinancingCategoryLang,
} from "../repositories/FinancingCategoryLangRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";
import { db } from "../models";

interface CreateFinancingCategoryData {
  slug: string;
  is_active?: boolean;
  translations: Array<{
    lang_code: string;
    name: string;
  }>;
}

interface UpdateFinancingCategoryData {
  slug?: string;
  is_active?: boolean;
  translations?: Array<{
    lang_code: string;
    name: string;
  }>;
}

export const createFinancingCategoryService = async (data: CreateFinancingCategoryData) => {
  try {
    // Create the main financing category
    const financingCategory = await createFinancingCategory({
      slug: data.slug,
      is_active: data.is_active ?? true,
    });

    // Create translations
    if (data.translations && data.translations.length > 0) {
      const translationPromises = data.translations.map(async translation => {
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

        return createFinancingCategoryLang({
          financing_category_id: financingCategory.id,
          lang_id: language.id,
          title: translation.name,
        });
      });
      await Promise.all(translationPromises);
    }

    return await getFinancingCategoryWithRelations(financingCategory.id);
  } catch (error) {
    throw error;
  }
};

export const getAllFinancingCategoriesService = async ({
  languageCode,
  includeFeatures = false,
  page = 1,
  limit = 12,
}: {
  languageCode?: string;
  includeFeatures?: boolean;
  page?: number;
  limit?: number;
}) => {
  try {
    const offset = (page - 1) * limit;

    // ----- includes -----
    const includeOptions: any[] = [
      {
        model: db.FinancingCategoryLang,
        as: "translations",
        required: false,
        include: [
          {
            model: db.Language,
            as: "language",
            required: false,
            ...(languageCode && {
              where: {
                code: languageCode,
                is_active: true,
                deleted_at: null,
              },
            }),
          },
        ],
      },
    ];

    if (includeFeatures) {
      includeOptions.push({
        model: db.FinancingTypes,
        as: "financingTypes",
        where: { deleted_at: null },
        required: false,
        include: [
          {
            model: db.FinancingFeatures,
            as: "financingFeatures",
            where: { deleted_at: null },
            required: false,
            include: [
              {
                model: db.FinancingFeatureLang,
                as: "translations",
                required: false,
                include: [
                  {
                    model: db.Language,
                    as: "language",
                    required: false,
                    ...(languageCode && {
                      where: {
                        code: languageCode,
                        is_active: true,
                        deleted_at: null,
                      },
                    }),
                  },
                ],
              },
            ],
          },
        ],
      });
    }

    // ----- query -----
    const { count, rows } = await financingCategoriesFindAndCountAll({
      where: { deleted_at: null },
      include: includeOptions,
      order: [
        ["created_at", "DESC"],
        // If you want features sorted, Sequelize requires path-based order:
        // [ { model: db.FinancingTypes, as: 'financingTypes' },
        //   { model: db.FinancingFeatures, as: 'financingFeatures' }, 'sort_order', 'ASC' ],
      ],
      limit,
      offset,
      distinct: true, // important when using include to get accurate count
    });

    const totalPages = Math.ceil(count / limit);

    const categories = rows.map((r: any) => r.toJSON());

    return {
      categories,
      pagination: {
        currentPage: page,
        totalPage: totalPages,
        totalRecords: count,
      },
    };
  } catch (error) {
    throw error;
  }
};


export const getFinancingCategoryByIdService = async (
  id: string,
  languageCode?: string,
  includeFeatures?: boolean
) => {
  try {
    const includeOptions: any = [
      {
        model: db.FinancingCategoryLang,
        as: 'translations',
        include: [
          {
            model: db.Language,
            as: 'language',
          }
        ]
      }
    ];

    // Filter translations by language code if provided
    if (languageCode) {
      includeOptions[0].include[0].where = {
        code: languageCode,
        is_active: true,
        deleted_at: null
      };
    }

    // Include financing types and their features if requested
    if (includeFeatures) {
      includeOptions.push({
        model: db.FinancingTypes,
        as: 'financingTypes',
        where: { deleted_at: null },
        required: false,
        include: [
          {
            model: db.FinancingFeatures,
            as: 'financingFeatures',
            where: { deleted_at: null },
            required: false,
            include: [
              {
                model: db.FinancingFeatureLang,
                as: 'translations',
                required: false,
                include: [
                  {
                    model: db.Language,
                    as: 'language',
                    ...(languageCode && {
                      where: { code: languageCode, is_active: true, deleted_at: null }
                    })
                  }
                ]
              }
            ],
            order: [['sort_order', 'ASC']]
          }
        ]
      });
    }

    const category = await findOneFinancingCategory({
      where: { id, deleted_at: null },
      include: includeOptions,
    });

    if (!category) {
      throw new Error('Financing category not found');
    }

    return category;
  } catch (error) {
    throw error;
  }
};

export const getFinancingCategoryBySlugService = async (
  slug: string,
  languageCode?: string,
  includeFeatures?: boolean
) => {
  try {
    const includeOptions: any = [
      {
        model: db.FinancingCategoryLang,
        as: 'translations',
        include: [
          {
            model: db.Language,
            as: 'language',
          }
        ]
      }
    ];

    // Filter translations by language code if provided
    if (languageCode) {
      includeOptions[0].include[0].where = {
        code: languageCode,
        is_active: true,
        deleted_at: null
      };
    }

    // Include financing types and their features if requested
    if (includeFeatures) {
      includeOptions.push({
        model: db.FinancingTypes,
        as: 'financingTypes',
        where: { deleted_at: null },
        required: false,
        include: [
          {
            model: db.FinancingFeatures,
            as: 'financingFeatures',
            where: { deleted_at: null },
            required: false,
            include: [
              {
                model: db.FinancingFeatureLang,
                as: 'translations',
                required: false,
                include: [
                  {
                    model: db.Language,
                    as: 'language',
                    ...(languageCode && {
                      where: { code: languageCode, is_active: true, deleted_at: null }
                    })
                  }
                ]
              }
            ],
            order: [['sort_order', 'ASC']]
          }
        ]
      });
    }

    const category = await findOneFinancingCategory({
      where: { slug, deleted_at: null, is_active: true },
      include: includeOptions,
    });

    if (!category) {
      throw new Error('Financing category not found');
    }

    return category;
  } catch (error) {
    throw error;
  }
};

export const updateFinancingCategoryService = async (
  id: string,
  data: UpdateFinancingCategoryData
) => {
  try {
    const existingCategory = await findOneFinancingCategory({
      where: { id, deleted_at: null },
    });

    if (!existingCategory) {
      throw new Error('Financing category not found');
    }

    // Update main category data
    const updateData: any = {};
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.is_active !== undefined) updateData.is_active = data.is_active;

    if (Object.keys(updateData).length > 0) {
      await updateFinancingCategory(updateData, {
        where: { id },
      });
    }

    // Update translations
    if (data.translations && data.translations.length > 0) {
      const updatePromises = data.translations.map(async translation => {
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

        const existingTranslation = await findOneFinancingCategoryLang({
          where: {
            financing_category_id: id,
            lang_id: language.id,
            deleted_at: null,
          },
        });

        if (existingTranslation) {
          return updateFinancingCategoryLang(
            { title: translation.name },
            {
              where: {
                financing_category_id: id,
                lang_id: language.id,
              },
            }
          );
        } else {
          return createFinancingCategoryLang({
            financing_category_id: id,
            lang_id: language.id,
            title: translation.name,
          });
        }
      });

      await Promise.all(updatePromises);
    }

    return await getFinancingCategoryWithRelations(id);
  } catch (error) {
    throw error;
  }
};

export const deleteFinancingCategoryService = async (id: string) => {
  try {
    const existingCategory = await findOneFinancingCategory({
      where: { id, deleted_at: null },
    });

    if (!existingCategory) {
      throw new Error('Financing category not found');
    }

    // Soft delete the category
    await updateFinancingCategory(
      { deleted_at: new Date(), is_active: false },
      { where: { id } }
    );

    // Soft delete related translations
    await updateFinancingCategoryLang(
      { deleted_at: new Date() },
      { where: { financing_category_id: id } }
    );

    return { message: 'Financing category deleted successfully' };
  } catch (error) {
    throw error;
  }
};

// Helper function to get category with all relations
const getFinancingCategoryWithRelations = async (id: string) => {
  return await findOneFinancingCategory({
    where: { id, deleted_at: null },
    include: [
      {
        model: db.FinancingCategoryLang,
        as: 'translations',
        include: [
          {
            model: db.Language,
            as: 'language',
          }
        ]
      }
    ],
  });
};