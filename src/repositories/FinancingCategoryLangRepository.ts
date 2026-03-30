import { db } from "../models";

const { FinancingCategoryLang } = db;

const findOneFinancingCategoryLang = (args: any) => {
  return FinancingCategoryLang.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingCategoryLang = (args: any) => {
  return FinancingCategoryLang.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingCategoryLang = (args: any, otherArgs?: any) => {
  return FinancingCategoryLang.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingCategoryLang = (data: any, args: any) => {
  return FinancingCategoryLang.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const financingCategoryLangFindAndCountAll = (data: any) => {
  return FinancingCategoryLang.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneFinancingCategoryLang,
  findAllFinancingCategoryLang,
  createFinancingCategoryLang,
  updateFinancingCategoryLang,
  financingCategoryLangFindAndCountAll,
};
