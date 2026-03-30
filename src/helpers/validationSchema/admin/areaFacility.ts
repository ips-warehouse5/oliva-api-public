import Joi from "joi";

export const distance = Joi.number()
  .precision(2)            // Allow numbers with up to 2 decimal places
  .optional()              // The field is optional (can be omitted)
  .allow(null)             // Allow null value
  .empty("")               // Allow empty string (for form or spreadsheet input)
  .messages({
    "number.base": "Distance must be a valid number", // Ensure the value is a number
    "number.precision": "Distance must have at most 2 decimal places" // Ensure precision is limited to 2 decimals
  });

export const RegisterAreaFacilitySchema = Joi.object({
  area_id: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Area Details must be a string",
    "string.empty": "Area Details cannot be empty",
    "any.required": "Area Details is required",
  }),
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),
  description: Joi.string().optional().allow(null).empty(""),
  category: Joi.string().required().messages({
    "string.base": "Category must be a string",
    "string.empty": "Category cannot be empty",
    "any.required": "Category is required",
  }),
  distance_km: distance,
});


export const UpdateAreaFacilityIdParamSchema = Joi.object({
  areaFacilityId: Joi.string().uuid().required(),
});


export const UpdateAreaFacilitySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),
  description: Joi.string().optional().allow(null).empty(""),
  category: Joi.string().required().messages({
    "string.base": "Category must be a string",
    "string.empty": "Category cannot be empty",
    "any.required": "Category is required",
  }),
  distance_km: distance,
});


export const GetAllAreaFacilitySchema = Joi.object({
  area_id: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Area Details must be a string",
    "string.empty": "Area Details cannot be empty",
    "any.required": "Area Details is required",
  }),
  page: Joi.number().optional().default(1),
  limit: Joi.number().optional().default(12),
  search: Joi.string().optional().allow().empty(""),
  sortBy: Joi.string().optional().allow().empty(""),
  sortOrder: Joi.string().optional().allow().empty(""),
});