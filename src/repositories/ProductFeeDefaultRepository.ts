import { db } from "../models";

const { ProductFeeDefault } = db;

const findOneProductFeeDefault = (args: any) => {
  return ProductFeeDefault.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllProductFeeDefault = (args: any) => {
  return ProductFeeDefault.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createProductFeeDefault = (args: any, otherArgs?: any) => {
  return ProductFeeDefault.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateProductFeeDefault = (data: any, args: any) => {
  return ProductFeeDefault.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const ProductFeeDefaultFindAndCountAll = (data: any) => {
  return ProductFeeDefault.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneProductFeeDefault,
  findAllProductFeeDefault,
  createProductFeeDefault,
  updateProductFeeDefault,
  ProductFeeDefaultFindAndCountAll,
};
