import Joi from "joi";

export const ResaleIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const UpdateResaleDetailsSchema = Joi.object({
  country: Joi.string().uuid().optional(),
  city: Joi.string().uuid().optional(),
  district: Joi.string().optional(),
  geo_point: Joi.object({
    lat: Joi.number().required(),
    lng: Joi.number().required(),
  }).optional(),
  description: Joi.string().optional(),
  value_proposition: Joi.array().items(Joi.string()).optional(),
  // STANDARDIZED PROPERTY FIELDS
  area_sqm: Joi.number().positive().optional(),
  bedrooms: Joi.number().integer().min(0).optional(),
  total_rooms: Joi.number().integer().min(1).optional(),
  price: Joi.number().positive().optional(),
  price_currency: Joi.string().length(3).uppercase().optional(),
});

export const UpdateResaleSeoSchema = Joi.object({
  slug: Joi.string().required(),
  meta_title: Joi.string().required(),
  meta_description: Joi.string().required(),
  canonical_url: Joi.string().uri().required(),
  schema_json_ld: Joi.object().optional(),
});

export const UpdateResaleMediaSchema = Joi.object({
  photos: Joi.array().items(Joi.string().uri()).optional(),
  video_links: Joi.array().items(Joi.string().uri()).optional(),
  floorplans: Joi.array().items(Joi.string().uri()).optional(),
  investment_memo: Joi.string().uri().optional(),
});

export const OverrideResaleLabelsSchema = Joi.object({
  labels: Joi.array().items(Joi.string()).required(),
});
