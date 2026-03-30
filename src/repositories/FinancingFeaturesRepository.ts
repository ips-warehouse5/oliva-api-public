import { db } from "../models";

const { FinancingFeatures } = db;

const findOneFinancingFeature = (args: any) => {
  return FinancingFeatures.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingFeatures = () => {
  return FinancingFeatures.findAll({});
};

const createFinancingFeature = (args: any, otherArgs?: any) => {
  return FinancingFeatures.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingFeature = (data: any, args: any) => {
  return FinancingFeatures.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const financingFeaturesFindAndCountAll = (data: any) => {
  return FinancingFeatures.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneFinancingFeature,
  findAllFinancingFeatures,
  createFinancingFeature,
  updateFinancingFeature,
  financingFeaturesFindAndCountAll,
};
