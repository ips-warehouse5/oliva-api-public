import { db } from "../models";

const { FinancingTypes } = db;

const findOneFinancingType = (args: any) => {
  return FinancingTypes.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingTypes = (args: any) => {
  return FinancingTypes.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingType = (args: any, otherArgs?: any) => {
  return FinancingTypes.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingType = (data: any, args: any) => {
  return FinancingTypes.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const financingTypesFindAndCountAll = (data: any) => {
  return FinancingTypes.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneFinancingType,
  findAllFinancingTypes,
  createFinancingType,
  updateFinancingType,
  financingTypesFindAndCountAll,
};