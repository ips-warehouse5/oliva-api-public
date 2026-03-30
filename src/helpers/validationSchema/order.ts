import Joi from "joi";

export const CreateOrderSchema = Joi.object({
  closing_process_id: Joi.string().uuid().required(),
  buyer_id: Joi.string().uuid().required(),
  items: Joi.array()
    .items(
      Joi.object({
        sku: Joi.string().required(),
        name: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        unit_price: Joi.number().precision(2).min(0).required(),
      })
    )
    .min(1)
    .required(),
  currency: Joi.string().max(8).required(),
  metadata: Joi.object().optional(),
  idempotency_key: Joi.string().optional().allow(null, ""),
});

export const GetOrderSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
