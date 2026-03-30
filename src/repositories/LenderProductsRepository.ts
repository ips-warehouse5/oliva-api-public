import { db } from "../models";

const { LenderProducts } = db;

const findOneLenderProduct = (args: any) => {
  return LenderProducts.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLenderProducts = (args: any) => {
  return LenderProducts.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLenderProduct = (args: any, otherArgs?: any) => {
  return LenderProducts.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLenderProduct = (data: any, args: any) => {
  return LenderProducts.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteLenderProduct = (args: any) => {
  return LenderProducts.destroy({
    ...(args ? { ...args } : {}),
  });
};

const lenderProductsFindAndCountAll = (data: any) => {
  return LenderProducts.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findLenderProductWithTranslations = (lenderProductId: string, langCode?: string) => {
  const includeOptions: any = [
    {
      model: db.LenderProductsLang,
      as: 'translations',
      include: [
        {
          model: db.Language,
          as: 'language',
          ...(langCode && {
            where: {
              code: langCode,
              is_active: true,
              deleted_at: null
            }
          })
        }
      ]
    },
    {
      model: db.Lenders,
      as: 'lender'
    },
    {
      model: db.FinancingTypes,
      as: 'financing_type'
    }
  ];

  return LenderProducts.findOne({
    where: { id: lenderProductId },
    include: includeOptions,
  });
};

const findAllLenderProductsWithTranslations = (langCode?: string, lenderId?: string, financingCategoryId?: string) => {
  const includeOptions: any = [
    {
      model: db.LenderProductsLang,
      as: 'translations',
      include: [
        {
          model: db.Language,
          as: 'language',
          ...(langCode && {
            where: {
              code: langCode,
              is_active: true,
              deleted_at: null
            }
          })
        }
      ]
    },
    {
      model: db.Lenders,
      as: 'lender'
    },
    {
      model: db.FinancingTypes,
      as: 'financing_type'
    }
  ];

  const whereOptions: any = { deleted_at: null };
  if (lenderId) {
    whereOptions.lender_id = lenderId;
  }
  if (financingCategoryId) {
    whereOptions.financing_type_id = financingCategoryId;
  }

  return LenderProducts.findAll({
    where: whereOptions,
    include: includeOptions,
    order: [['created_at', 'DESC']],
  });
};

const findLenderProductsByLender = (lenderId: string, langCode?: string) => {
  const includeOptions: any = [
    {
      model: db.LenderProductsLang,
      as: 'translations',
      include: [
        {
          model: db.Language,
          as: 'language',
          ...(langCode && {
            where: {
              code: langCode,
              is_active: true,
              deleted_at: null
            }
          })
        }
      ]
    },
    {
      model: db.FinancingTypes,
      as: 'financing_type'
    }
  ];

  return LenderProducts.findAll({
    where: {
      lender_id: lenderId,
      is_active: true,
      deleted_at: null
    },
    include: includeOptions,
    order: [['product_code', 'ASC']],
  });
};

export {
  findOneLenderProduct,
  findAllLenderProducts,
  createLenderProduct,
  updateLenderProduct,
  deleteLenderProduct,
  lenderProductsFindAndCountAll,
  findLenderProductWithTranslations,
  findAllLenderProductsWithTranslations,
  findLenderProductsByLender,
};