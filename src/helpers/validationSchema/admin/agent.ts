import Joi from "joi";
import { validatePhoneNumber } from "@/helpers/validators/phone.validator";

export const RegisterAgentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "any.required": "Name is required",
  }),
  status: Joi.string().trim().valid("active", "inactive").required().messages({
    "string.base": "Status must be a string",
    "string.empty": "Status cannot be empty",
    "any.required": "Status is required",
  }),
  country: Joi.string().trim().required().messages({
    "string.base": "Country must be a string",
    "string.empty": "Country cannot be empty",
    "any.required": "Country is required",
  }),
  area_ids: Joi.alternatives().try(
    Joi.array().items(Joi.string().uuid()),
    Joi.string().custom((value) => JSON.parse(value))
  ).optional(),

  developer_ids: Joi.alternatives().try(
    Joi.array().items(Joi.string().uuid()),
    Joi.string().custom((value) => JSON.parse(value))
  ).optional(),

  promotion_ids: Joi.alternatives().try(
    Joi.array().items(Joi.string().uuid()),
    Joi.string().custom((value) => JSON.parse(value))
  ).optional(),

  languages: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim().min(2).max(100)),
    Joi.string().custom((value) => JSON.parse(value))
  ).optional(),
  description: Joi.string().allow(null).empty('').optional(),
  email: Joi.string().email().optional().allow(null).empty('').messages({
    "string.email": "Please provide a valid email address",
  }),
  phone_number: Joi.string()
    .optional()
    .allow(null)
    .empty("")
    .custom(validatePhoneNumber)
    .messages({
      "phone.invalid": "Please provide a valid international phone number",
    }),
  personal_email: Joi.string().email().optional().allow(null).empty('').messages({
    "string.email": "Please provide a valid email address",
  }),
  personal_phone_number: Joi.string()
    .optional()
    .allow(null)
    .empty("")
    .custom(validatePhoneNumber)
    .messages({
      "phone.invalid": "Please provide a valid international phone number",
    }),
  properties_ids: Joi.alternatives().try(
    Joi.array().items(Joi.string().uuid()),
    Joi.string().custom((value) => JSON.parse(value))
  ).optional(),
  calendly_link: Joi.string().optional().allow(null).empty(''),
  broker_card_number: Joi.string().optional().allow(null).empty(''),
  broker_card_expiration_date: Joi.string().optional().allow(null).empty(''),
});


export const UpdateAgentIdParamSchema = Joi.object({
  agentId: Joi.string().uuid().required(),
});


