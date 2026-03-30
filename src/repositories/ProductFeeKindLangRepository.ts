import { db } from "../models";

const { ProductFeeKindLang } = db;

const findOneProductFeeKindLang = (args: any) => {
  return ProductFeeKindLang.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllProductFeeKindLang = (args: any) => {
  return ProductFeeKindLang.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createProductFeeKindLang = (args: any, otherArgs?: any) => {
  return ProductFeeKindLang.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateProductFeeKindLang = (data: any, args: any) => {
  return ProductFeeKindLang.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const ProductFeeKindLangFindAndCountAll = (data: any) => {
  return ProductFeeKindLang.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneProductFeeKindLang,
  findAllProductFeeKindLang,
  createProductFeeKindLang,
  updateProductFeeKindLang,
  ProductFeeKindLangFindAndCountAll,
};
