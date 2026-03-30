import Joi from "joi";

export const OfferIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateOfferSchema = Joi.object({
  listing_id: Joi.string().uuid().required(),
  buyer_id: Joi.string().uuid().required(),
  amount: Joi.number().precision(2).required(),
  currency: Joi.string().max(8).optional(),
  offer_metadata: Joi.object().optional(),
});

export const GetOfferSchema = OfferIdParamSchema;

export const ListOffersSchema = Joi.object({
  listing_id: Joi.string().uuid().optional(),
  buyer_id: Joi.string().uuid().optional(),
  status: Joi.string().optional(),
  limit: Joi.number().integer().min(1).max(200).optional(),
  offset: Joi.number().integer().min(0).optional(),
});

export const UpdateOfferSchema = Joi.object({
  status: Joi.string()
    .valid(
      "SUBMITTED",
      "UNDER_REVIEW",
      "ACCEPTED",
      "COUNTERED",
      "DECLINED",
      "WITHDRAWN",
      "EXPIRED"
    )
    .optional(),
  is_active: Joi.boolean().optional(),
  offer_metadata: Joi.object().optional(),
  amount: Joi.number().precision(2).optional(),
});
