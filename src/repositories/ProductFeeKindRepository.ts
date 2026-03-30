import { db } from "../models";

const { ProductFeeKind } = db;

const findOneProductFeeKind = (args: any) => {
  return ProductFeeKind.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllProductFeeKind = (args: any) => {
  return ProductFeeKind.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createProductFeeKind = (args: any, otherArgs?: any) => {
  return ProductFeeKind.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateProductFeeKind = (data: any, args: any) => {
  return ProductFeeKind.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const ProductFeeKindFindAndCountAll = (data: any) => {
  return ProductFeeKind.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneProductFeeKind,
  findAllProductFeeKind,
  createProductFeeKind,
  updateProductFeeKind,
  ProductFeeKindFindAndCountAll,
};
