import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if (
    (modelsModule as any).db &&
    (modelsModule as any).db.FinancingRecommendation
  ) {
    return (modelsModule as any).db.FinancingRecommendation;
  }
  if ((modelsModule as any).FinancingRecommendation) {
    return (modelsModule as any).FinancingRecommendation;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.FinancingRecommendation
  ) {
    return (modelsModule as any).sequelize.models.FinancingRecommendation;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.FinancingRecommendation) {
    return def.models.FinancingRecommendation;
  }
  if (def && def.db && def.db.FinancingRecommendation) {
    return def.db.FinancingRecommendation;
  }
  throw new Error(
    "FinancingRecommendationsRepository: cannot resolve FinancingRecommendation model from '@/models'"
  );
};

const Model = resolveModel();

const findAllFinancingRecommendations = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });

const findOneFinancingRecommendation = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });

const findAndCountAllFinancingRecommendations = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const createFinancingRecommendation = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );

const bulkCreateFinancingRecommendations = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateFinancingRecommendation = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });

const deleteFinancingRecommendation = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

export {
  findAllFinancingRecommendations,
  findOneFinancingRecommendation,
  findAndCountAllFinancingRecommendations,
  createFinancingRecommendation,
  bulkCreateFinancingRecommendations,
  updateFinancingRecommendation,
  deleteFinancingRecommendation,
};
