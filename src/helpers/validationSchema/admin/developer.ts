import Joi from "joi";
import { validatePhoneNumber } from "@/helpers/validators/phone.validator";

export const RegisterDeveloperSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),
  phone_number: Joi.string()
    .optional()
    .allow(null)
    .empty("")
    .custom(validatePhoneNumber)
    .messages({
      "phone.invalid": "Please provide a valid international phone number",
    }),
  blog_url: Joi.string().uri().optional().allow(null).empty(""),
  website_url: Joi.string()
    .uri()
    .optional()
    .allow(null)
    .empty("")
    .messages({
      "string.uri": "Please provide a valid website URL",
    }),
  description: Joi.string().optional().allow(null).empty(""),
  agent_url: Joi.string().optional().allow(null).empty(""),
  contact_name: Joi.string().optional().allow(null).empty(""),
});


export const UpdateDeveloperIdParamSchema = Joi.object({
  developerId: Joi.string().uuid().required(),
});


export const UpdateDeveloperSchema = Joi.object({
  email: Joi.string().email().optional().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),
  phone_number: Joi.string()
    .optional()
    .allow(null)
    .empty("")
    .custom(validatePhoneNumber)
    .messages({
      "phone.invalid": "Please provide a valid international phone number",
    }),
  blog_url: Joi.string().uri().optional().allow(null).empty(""),
  website_url: Joi.string().uri().optional().allow(null).empty(""),
  description: Joi.string().optional().allow(null).empty(""),
  agent_url: Joi.string().optional().allow(null).empty(""),
  contact_name: Joi.string().optional().allow(null).empty(""),
});
