import {
  createFinancingType,
  findOneFinancingType,
  findAllFinancingTypes,
  updateFinancingType,
  financingTypesFindAndCountAll,
} from "../repositories/FinancingTypesRepository";
import {
  createFinancingTypeLang,
  findOneFinancingTypeLang,
  updateFinancingTypeLang,
} from "../repositories/FinancingTypeLangRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";
import { db } from "../models";

interface CreateFinancingTypeData {
  financing_category_id: string;
  slug?: string;
  is_active?: boolean;
  translations: Array<{
    lang_code: string;
    title: string;
    description?: string;
  }>;
}

interface UpdateFinancingTypeData {
  financing_category_id?: string;
  slug?: string;
  is_active?: boolean;
  translations?: Array<{
    lang_code: string;
    title: string;
    description?: string;
  }>;
}

export const createFinancingTypeService = async (data: CreateFinancingTypeData) => {
  try {
    // Create the main financing type
    const financingType = await createFinancingType({
      financing_category_id: data.financing_category_id,
      slug: data.slug || null,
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

        return createFinancingTypeLang({
          financing_type_id: financingType.id,
          lang_id: language.id,
          title: translation.title,
          description: translation.description || null,
        });
      });
      await Promise.all(translationPromises);
    }

    return await getFinancingTypeWithRelations(financingType.id);
  } catch (error) {
    throw error;
  }
};

export const getAllFinancingTypesService = async ({
  languageCode,
  categoryId,
  page = 1,
  limit = 12,
}: {
  languageCode?: string;
  categoryId?: string;
  page?: number;
  limit?: number;
}) => {
  try {
    const offset = (page - 1) * limit;

    const whereClause: any = { deleted_at: null };
    if (categoryId) {
      whereClause.financing_category_id = categoryId;
    }

    const includeOptions: any[] = [
      {
        model: db.FinancingTypeLang,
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
      {
        model: db.FinancingCategories,
        as: "category",
        required: false,
        where: { deleted_at: null },
      },
    ];

    const { count, rows } = await financingTypesFindAndCountAll({
      where: whereClause,
      include: includeOptions,
      order: [["created_at", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    const totalPages = Math.ceil(count / limit);
    const types = rows.map((r: any) => r.toJSON());

    return {
      financingTypes: types,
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

export const getFinancingTypeByIdService = async (
  id: string,
  languageCode?: string
) => {
  try {
    const includeOptions: any = [
      {
        model: db.FinancingTypeLang,
        as: 'translations',
        include: [
          {
            model: db.Language,
            as: 'language',
            ...(languageCode && {
              where: { code: languageCode, is_active: true, deleted_at: null }
            })
          }
        ]
      },
      {
        model: db.FinancingCategories,
        as: 'category',
        where: { deleted_at: null },
        required: false,
      }
    ];

    const type = await findOneFinancingType({
      where: { id, deleted_at: null },
      include: includeOptions,
    });

    if (!type) {
      throw new Error('Financing type not found');
    }

    return type;
  } catch (error) {
    throw error;
  }
};

export const getFinancingTypeBySlugService = async (
  slug: string,
  languageCode?: string
) => {
  try {
    const includeOptions: any = [
      {
        model: db.FinancingTypeLang,
        as: 'translations',
        include: [
          {
            model: db.Language,
            as: 'language',
            ...(languageCode && {
              where: { code: languageCode, is_active: true, deleted_at: null }
            })
          }
        ]
      },
      {
        model: db.FinancingCategories,
        as: 'category',
        where: { deleted_at: null },
        required: false,
      }
    ];

    const type = await findOneFinancingType({
      where: { slug, deleted_at: null, is_active: true },
      include: includeOptions,
    });

    if (!type) {
      throw new Error('Financing type not found');
    }

    return type;
  } catch (error) {
    throw error;
  }
};

export const updateFinancingTypeService = async (
  id: string,
  data: UpdateFinancingTypeData
) => {
  try {
    const existingType = await findOneFinancingType({
      where: { id, deleted_at: null },
    });

    if (!existingType) {
      throw new Error('Financing type not found');
    }

    // Update main type data
    const updateData: any = {};
    if (data.financing_category_id !== undefined) updateData.financing_category_id = data.financing_category_id;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.is_active !== undefined) updateData.is_active = data.is_active;

    if (Object.keys(updateData).length > 0) {
      await updateFinancingType(updateData, {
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

        const existingTranslation = await findOneFinancingTypeLang({
          where: {
            financing_type_id: id,
            lang_id: language.id,
            deleted_at: null,
          },
        });

        if (existingTranslation) {
          return updateFinancingTypeLang(
            {
              title: translation.title,
              description: translation.description || null
            },
            {
              where: {
                financing_type_id: id,
                lang_id: language.id,
              },
            }
          );
        } else {
          return createFinancingTypeLang({
            financing_type_id: id,
            lang_id: language.id,
            title: translation.title,
            description: translation.description || null,
          });
        }
      });

      await Promise.all(updatePromises);
    }

    return await getFinancingTypeWithRelations(id);
  } catch (error) {
    throw error;
  }
};

export const deleteFinancingTypeService = async (id: string) => {
  try {
    const existingType = await findOneFinancingType({
      where: { id, deleted_at: null },
    });

    if (!existingType) {
      throw new Error('Financing type not found');
    }

    // Soft delete the type
    await updateFinancingType(
      { deleted_at: new Date(), is_active: false },
      { where: { id } }
    );

    // Soft delete related translations
    await updateFinancingTypeLang(
      { deleted_at: new Date() },
      { where: { financing_type_id: id } }
    );

    return { message: 'Financing type deleted successfully' };
  } catch (error) {
    throw error;
  }
};

// Helper function to get type with all relations
const getFinancingTypeWithRelations = async (id: string) => {
  return await findOneFinancingType({
    where: { id, deleted_at: null },
    include: [
      {
        model: db.FinancingTypeLang,
        as: 'translations',
        include: [
          {
            model: db.Language,
            as: 'language',
          }
        ]
      },
      {
        model: db.FinancingCategories,
        as: 'category',
      }
    ],
  });
};
