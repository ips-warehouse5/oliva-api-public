import Joi from "joi";

export const RecommendationIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateRecommendationSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().optional(),
  financing_type: Joi.string().required(),
  buyer_type: Joi.string().required(),
  user_id: Joi.string().required(),
  session_id: Joi.string().required(),
});

export const UpdateRecommendationSchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().optional(),
  financing_type: Joi.string().optional(),
  buyer_type: Joi.string().optional(),
  user_id: Joi.string().optional(),
  session_id: Joi.string().optional(),
});
