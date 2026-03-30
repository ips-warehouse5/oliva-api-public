import { db } from "../models";

const { FinancingTypeLang } = db;

const findOneFinancingTypeLang = (args: any) => {
  return FinancingTypeLang.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingTypeLang = (args: any) => {
  return FinancingTypeLang.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingTypeLang = (args: any, otherArgs?: any) => {
  return FinancingTypeLang.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingTypeLang = (data: any, args: any) => {
  return FinancingTypeLang.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const financingTypeLangFindAndCountAll = (data: any) => {
  return FinancingTypeLang.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneFinancingTypeLang,
  findAllFinancingTypeLang,
  createFinancingTypeLang,
  updateFinancingTypeLang,
  financingTypeLangFindAndCountAll,
};