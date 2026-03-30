import Joi from "joi";

export const CreateActionLogSchema = Joi.object({
  closing_process_id: Joi.string().uuid().required(),
  actor_id: Joi.string().uuid().required(),
  actor_role: Joi.string().required(),
  action_type: Joi.string().required(),
  payload: Joi.object().optional(),
  idempotency_key: Joi.string().optional(),
});

export const ListActionLogsSchema = Joi.object({
  closing_process_id: Joi.string().uuid().optional(),
  actor_id: Joi.string().uuid().optional(),
  limit: Joi.number().integer().min(1).max(500).optional(),
  offset: Joi.number().integer().min(0).optional(),
});
