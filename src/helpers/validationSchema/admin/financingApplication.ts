import Joi from "joi";

export const FinancingApplicationIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const FinancingApplicationQuerySchema = Joi.object({
  status: Joi.string().optional(),
  user_id: Joi.string().uuid().optional(),
  financing_type: Joi.string().optional(),
  limit: Joi.number().min(1).max(100).optional(),
  offset: Joi.number().min(0).optional(),
});

export const UpdateFinancingApplicationStatusSchema = Joi.object({
  status: Joi.string().required(),
});
