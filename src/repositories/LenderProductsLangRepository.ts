import { db } from "../models";

const { LenderProductsLang } = db;

const findOneLenderProductLang = (args: any) => {
  return LenderProductsLang.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLenderProductsLang = (args: any) => {
  return LenderProductsLang.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLenderProductLang = (args: any, otherArgs?: any) => {
  return LenderProductsLang.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLenderProductLang = (data: any, args: any) => {
  return LenderProductsLang.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteLenderProductLang = (args: any) => {
  return LenderProductsLang.destroy({
    ...(args ? { ...args } : {}),
  });
};

const lenderProductsLangFindAndCountAll = (data: any) => {
  return LenderProductsLang.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findLenderProductLangWithAssociations = (lenderProductId: string, langId: string) => {
  return LenderProductsLang.findOne({
    where: {
      lender_product_id: lenderProductId,
      lang_id: langId
    },
    include: [
      {
        model: db.LenderProducts,
        as: 'lender_product',
        include: [
          {
            model: db.Lenders,
            as: 'lender'
          }
        ]
      },
      {
        model: db.Language,
        as: 'language'
      }
    ]
  });
};

const findAllLenderProductsLangByProduct = (lenderProductId: string) => {
  return LenderProductsLang.findAll({
    where: {
      lender_product_id: lenderProductId
    },
    include: [
      {
        model: db.Language,
        as: 'language'
      }
    ],
    order: [['created_at', 'ASC']],
  });
};

const bulkCreateLenderProductsLang = (data: any[], otherArgs?: any) => {
  return LenderProductsLang.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const bulkUpdateLenderProductsLang = (updates: any[]) => {
  return Promise.all(
    updates.map(({ where, data }) =>
      LenderProductsLang.update(data, { where })
    )
  );
};

export {
  findOneLenderProductLang,
  findAllLenderProductsLang,
  createLenderProductLang,
  updateLenderProductLang,
  deleteLenderProductLang,
  lenderProductsLangFindAndCountAll,
  findLenderProductLangWithAssociations,
  findAllLenderProductsLangByProduct,
  bulkCreateLenderProductsLang,
  bulkUpdateLenderProductsLang,
};