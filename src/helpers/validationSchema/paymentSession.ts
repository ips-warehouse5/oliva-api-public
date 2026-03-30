import Joi from "joi";

export const PaymentSessionIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreatePaymentSessionSchema = Joi.object({
  deposit_id: Joi.string().uuid().required(),
  provider: Joi.string().required(),
  session_payload: Joi.object().required(),
  expires_at: Joi.date().optional(),
});
