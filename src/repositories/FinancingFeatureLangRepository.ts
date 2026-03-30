import { db } from "../models";

const { FinancingFeatureLang } = db;

const findOneFinancingFeatureLang = (args: any) => {
  return FinancingFeatureLang.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingFeatureLang = (args: any) => {
  return FinancingFeatureLang.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingFeatureLang = (args: any, otherArgs?: any) => {
  return FinancingFeatureLang.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingFeatureLang = (data: any, args: any) => {
  return FinancingFeatureLang.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const financingFeatureLangFindAndCountAll = (data: any) => {
  return FinancingFeatureLang.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneFinancingFeatureLang,
  findAllFinancingFeatureLang,
  createFinancingFeatureLang,
  updateFinancingFeatureLang,
  financingFeatureLangFindAndCountAll,
};