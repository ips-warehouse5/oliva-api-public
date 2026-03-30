import Joi from "joi";

export const NeighborhoodIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const UpdateNeighborhoodDetailsSchema = Joi.object({
  name: Joi.string().optional(),
  description: Joi.string().optional(),
  highlights: Joi.array().items(Joi.string()).optional(),
  geo_point: Joi.object({
    lat: Joi.number().required(),
    lng: Joi.number().required(),
  }).optional(),
});
