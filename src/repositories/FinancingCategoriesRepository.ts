import { db } from "../models";

const { FinancingCategories } = db;

const findOneFinancingCategory = (args: any) => {
  return FinancingCategories.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingCategories = (args: any) => {
  return FinancingCategories.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingCategory = (args: any, otherArgs?: any) => {
  return FinancingCategories.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingCategory = (data: any, args: any) => {
  return FinancingCategories.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const financingCategoriesFindAndCountAll = (data: any) => {
  return FinancingCategories.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneFinancingCategory,
  findAllFinancingCategories,
  createFinancingCategory,
  updateFinancingCategory,
  financingCategoriesFindAndCountAll,
};