import Joi from "joi";

/**
 * Validation schema for listing ID parameter
 */
export const PropertyCardIdParamSchema = Joi.object({
  id: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "string.base": "Listing id must be a string",
    "string.guid": "Listing id must be a valid UUID",
    "any.required": "Listing id is required",
  }),
});

/**
 * Validation schema for updating off-plan representative data
 */
export const UpdateOffPlanCardDataSchema = Joi.object({
  representative_area_sqm: Joi.number().positive().optional().messages({
    "number.base": "Representative area must be a number",
    "number.positive": "Representative area must be positive",
  }),
  representative_bedrooms: Joi.number().integer().min(0).optional().messages({
    "number.base": "Representative bedrooms must be a number",
    "number.integer": "Representative bedrooms must be an integer",
    "number.min": "Representative bedrooms must be 0 or greater",
  }),
  starting_price: Joi.number().positive().optional().messages({
    "number.base": "Starting price must be a number",
    "number.positive": "Starting price must be positive",
  }),
  price_currency: Joi.string().length(3).uppercase().optional().messages({
    "string.base": "Price currency must be a string",
    "string.length": "Price currency must be 3 characters (e.g., USD)",
  }),
  handover_quarter: Joi.string().pattern(/^Q[1-4]\s\d{4}$/).optional().messages({
    "string.base": "Handover quarter must be a string",
    "string.pattern.base": "Handover quarter must be in format 'Q4 2024'",
  }),
  handover_date: Joi.date().iso().optional().messages({
    "date.base": "Handover date must be a valid date",
    "date.format": "Handover date must be in ISO format (YYYY-MM-DD)",
  }),
  construction_status: Joi.string()
    .valid("planning", "under_construction", "completed", "delayed")
    .optional()
    .messages({
      "string.base": "Construction status must be a string",
      "any.only": "Construction status must be one of: planning, under_construction, completed, delayed",
    }),
}).min(1).messages({
  "object.min": "At least one field must be provided for update",
});

/**
 * Validation schema for updating resale property data
 */
export const UpdateResaleCardDataSchema = Joi.object({
  built_up_area: Joi.number().positive().optional().messages({
    "number.base": "Built up area must be a number",
    "number.positive": "Built up area must be positive",
  }),
  beds: Joi.number().integer().min(0).optional().messages({
    "number.base": "Beds must be a number",
    "number.integer": "Beds must be an integer",
    "number.min": "Beds must be 0 or greater",
  }),
  total_rooms: Joi.number().integer().min(1).optional().messages({
    "number.base": "Total rooms must be a number",
    "number.integer": "Total rooms must be an integer", 
    "number.min": "Total rooms must be 1 or greater",
  }),
  property_price: Joi.number().positive().optional().messages({
    "number.base": "Property price must be a number",
    "number.positive": "Property price must be positive",
  }),
  price_currency: Joi.string().length(3).uppercase().optional().messages({
    "string.base": "Price currency must be a string",
    "string.length": "Price currency must be 3 characters (e.g., USD)",
  }),
  country: Joi.string().uuid().optional().messages({
    "string.base": "Country must be a string",
    "string.uuid": "Country must be a valid UUID",
  }),
  city: Joi.string().uuid().optional().messages({
    "string.base": "City must be a string",
    "string.uuid": "City must be a valid UUID",
    "string.min": "City must be at least 1 character",
  }),
  district: Joi.string().min(1).optional().messages({
    "string.base": "District must be a string",
    "string.min": "District must be at least 1 character",
  }),
}).min(1).messages({
  "object.min": "At least one field must be provided for update",
});

/**
 * Validation schema for multiple property cards query
 */
export const MultiplePropertyCardsQuerySchema = Joi.object({
  ids: Joi.array()
    .items(Joi.string().uuid({ version: "uuidv4" }))
    .min(1)
    .max(50)
    .required()
    .messages({
      "array.base": "IDs must be an array",
      "array.min": "At least 1 property ID is required",
      "array.max": "Maximum 50 property IDs allowed",
      "any.required": "Property IDs are required",
    }),
});