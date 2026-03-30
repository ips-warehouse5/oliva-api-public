import Joi from "joi";

export const ClosingProcessIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateClosingProcessSchema = Joi.object({
  flow_type: Joi.string().optional(),
  offer_id: Joi.string().uuid().optional().allow(null),
  listing_id: Joi.string().uuid().required(),
  buyer_id: Joi.string().uuid().required(),
  deadline_at: Joi.date().optional(),
  metadata: Joi.object().optional(),
});

export const ListClosingProcessesSchema = Joi.object({
  listing_id: Joi.string().uuid().optional(),
  buyer_id: Joi.string().uuid().optional(),
  flow_type: Joi.string().optional(),
  limit: Joi.number().integer().min(1).max(200).optional(),
  offset: Joi.number().integer().min(0).optional(),
});

export const UpdateClosingProcessSchema = Joi.object({
  current_phase: Joi.string().optional(),
  current_status: Joi.string().optional(),
  deadline_at: Joi.date().optional().allow(null),
  metadata: Joi.object().optional(),
});
