import Joi from "joi";

export const FeatureIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateFeatureSchema = Joi.object({
  key: Joi.string().required(),
  label: Joi.string().optional(),
  icon_url: Joi.string().uri().optional(),
  financing_type_id: Joi.string().uuid().required(),
});

export const UpdateFeatureSchema = Joi.object({
  key: Joi.string().required(),
  label: Joi.string().optional(),
  icon_url: Joi.string().uri().optional(),
  financing_type_id: Joi.string().uuid().optional(),
});
