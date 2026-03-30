import {
  findAllFinancingFeatures,
  findOneFinancingFeature,
  createFinancingFeature,
  updateFinancingFeature,
} from "@/repositories/FinancingFeaturesRepository";

export const getAllFeatures = async () => {
  return findAllFinancingFeatures();
};

export const getFeatureById = async (id: string) => {
  return findOneFinancingFeature({ where: { id } });
};

export const createFeature = async (data: any) => {
  return createFinancingFeature(data);
};

export const updateFeature = async (id: string, data: any) => {
  return updateFinancingFeature(data, { where: { id } });
};
