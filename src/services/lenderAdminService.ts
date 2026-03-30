import {
  createLender,
  findOneLender,
  findAllLenders,
  updateLender,
  deleteLender,
  lendersFindAndCountAll,
  findLenderWithTranslations,
  findAllLendersWithTranslations,
} from "../repositories/LendersRepository";
import {
  createLenderLang,
  findOneLenderLang,
  updateLenderLang,
} from "../repositories/LendersLangRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";
import { db } from "../models";

interface CreateLenderData {
  name: string;
  logo_asset_url?: string;
  translations?: Array<{
    lang_code: string;
    display_name: string;
  }>;
}

interface UpdateLenderData {
  name?: string;
  logo_asset_url?: string;
  translations?: Array<{
    lang_code: string;
    display_name: string;
  }>;
}

export const createLenderService = async (data: CreateLenderData) => {
  const transaction = await db.sequelize.transaction();

  try {
    const lender = await createLender(
      {
        name: data.name,
        logo_asset_url: data.logo_asset_url || null,
      },
      { transaction }
    );

    if (data.translations && data.translations.length > 0) {
      const translationPromises = data.translations.map(async translation => {
        // Look up language by code
        const language = await findOneLanguage({
          where: {
            code: translation.lang_code,
            is_active: true,
            deleted_at: null
          },
          transaction
        });

        if (!language) {
          throw new Error(`Language with code '${translation.lang_code}' not found`);
        }

        return createLenderLang(
          {
            lender_id: lender.id,
            lang_id: language.id,
            name: translation.display_name,
          },
          { transaction }
        );
      });
      await Promise.all(translationPromises);
    }

    await transaction.commit();
    return await findLenderWithTranslations(lender.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const getAllLendersService = async (languageCode?: string, page?: number, limit?: number) => {
  try {
    if (page && limit) {
      const offset = (page - 1) * limit;
      const includeOptions: any = [];

      if (languageCode) {
        includeOptions.push({
          model: db.LendersLang,
          as: 'translations',
          include: [
            {
              model: db.Language,
              as: 'language',
              where: { code: languageCode, is_active: true, deleted_at: null },
            }
          ]
        });
      }

      const result = await lendersFindAndCountAll({
        limit,
        offset,
        include: includeOptions,
        order: [['name', 'ASC']],
      });

      return {
        lenders: result.rows,
        pagination: {
          total: result.count,
          page,
          limit,
          totalPages: Math.ceil(result.count / limit),
        },
      };
    }

    return await findAllLendersWithTranslations(languageCode);
  } catch (error) {
    throw error;
  }
};

export const getLenderByIdService = async (id: string, languageCode?: string) => {
  try {
    const lender = await findLenderWithTranslations(id, languageCode);

    if (!lender) {
      throw new Error('Lender not found');
    }

    return lender;
  } catch (error) {
    throw error;
  }
};

export const updateLenderService = async (id: string, data: UpdateLenderData) => {
  const transaction = await db.sequelize.transaction();

  try {
    const existingLender = await findOneLender({
      where: { id, deleted_at: null },
      transaction
    });

    if (!existingLender) {
      throw new Error('Lender not found');
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.logo_asset_url !== undefined) updateData.logo_asset_url = data.logo_asset_url;

    if (Object.keys(updateData).length > 0) {
      await updateLender(updateData, {
        where: { id },
        transaction
      });
    }

    if (data.translations && data.translations.length > 0) {
      const updatePromises = data.translations.map(async translation => {
        // Look up language by code
        const language = await findOneLanguage({
          where: {
            code: translation.lang_code,
            is_active: true,
            deleted_at: null
          },
          transaction
        });

        if (!language) {
          throw new Error(`Language with code '${translation.lang_code}' not found`);
        }

        const existingTranslation = await findOneLenderLang({
          where: {
            lender_id: id,
            lang_id: language.id,
            deleted_at: null,
          },
          transaction
        });

        if (existingTranslation) {
          return updateLenderLang(
            { name: translation.display_name },
            {
              where: {
                lender_id: id,
                lang_id: language.id,
              },
              transaction
            }
          );
        } else {
          return createLenderLang(
            {
              lender_id: id,
              lang_id: language.id,
              name: translation.display_name,
            },
            { transaction }
          );
        }
      });

      await Promise.all(updatePromises);
    }

    await transaction.commit();
    return await findLenderWithTranslations(id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const deleteLenderService = async (id: string) => {
  const transaction = await db.sequelize.transaction();

  try {
    const existingLender = await findOneLender({
      where: { id, deleted_at: null },
      transaction
    });

    if (!existingLender) {
      throw new Error('Lender not found');
    }

    await updateLender(
      { deleted_at: new Date() },
      { where: { id }, transaction }
    );

    await updateLenderLang(
      { deleted_at: new Date() },
      { where: { lender_id: id }, transaction }
    );

    await transaction.commit();
    return { message: 'Lender deleted successfully' };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};