import { db } from "../models";
const { RecommendationFeed } = db;

const findRecommendationHistory = (
  user_id: string,
  limit: number = 20,
  options?: any
) =>
  RecommendationFeed.findAll({
    where: { user_id },
    order: [["created_at", "DESC"]],
    limit,
    ...(options || {}),
  });

const findOneRecommendation = (args: any) =>
  RecommendationFeed.findOne({ ...(args || {}) });

const findAllRecommendations = (args: any) =>
  RecommendationFeed.findAll({ ...(args || {}) });

const createRecommendation = (data: any, options?: any) =>
  RecommendationFeed.create({ ...(data || {}) }, { ...(options || {}) });

const updateRecommendation = (data: any, args: any) =>
  RecommendationFeed.update(data, { ...(args || {}) });

const deleteRecommendation = (args: any) =>
  RecommendationFeed.destroy({ ...(args || {}) });

export {
  findRecommendationHistory,
  findOneRecommendation,
  findAllRecommendations,
  createRecommendation,
  updateRecommendation,
  deleteRecommendation,
};
