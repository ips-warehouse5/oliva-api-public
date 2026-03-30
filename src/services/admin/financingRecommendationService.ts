import {
  findAllFinancingRecommendations,
  findOneFinancingRecommendation,
  createFinancingRecommendation,
  updateFinancingRecommendation,
  deleteFinancingRecommendation,
} from "@/repositories/FinancingRecommendationsRepository";

export const getAllRecommendations = async () => {
  return findAllFinancingRecommendations();
};

export const getRecommendationById = async (id: string) => {
  return findOneFinancingRecommendation({ where: { id } });
};

export const createRecommendation = async (data: any) => {
  return createFinancingRecommendation(data);
};

export const updateRecommendation = async (id: string, data: any) => {
  return updateFinancingRecommendation(data, { where: { id } });
};

export const deleteRecommendation = async (id: string) => {
  return deleteFinancingRecommendation({ where: { id } });
};
