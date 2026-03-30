import Joi from "joi";

export const DepositIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateDepositSchema = Joi.object({
  closing_process_id: Joi.string().uuid().required(),
  amount: Joi.number().precision(2).required(),
  currency: Joi.string().max(8).optional(),
  due_at: Joi.date().optional(),
  provider_meta: Joi.object().optional(),
});

export const ListDepositsSchema = Joi.object({
  closing_process_id: Joi.string().uuid().optional(),
  status: Joi.string().optional(),
  limit: Joi.number().integer().min(1).max(200).optional(),
  offset: Joi.number().integer().min(0).optional(),
});

export const UpdateDepositSchema = Joi.object({
  status: Joi.string().optional(),
  payment_reference: Joi.string().optional().allow(null, ""),
  provider_meta: Joi.object().optional(),
});
