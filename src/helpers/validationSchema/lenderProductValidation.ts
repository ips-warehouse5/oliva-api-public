import Joi from "joi";

const translationSchema = Joi.object({
  lang_code: Joi.string().trim().required().messages({
    "string.base": "Language code must be a string",
    "any.required": "Language code is required",
  }),
  name: Joi.string().trim().max(200).optional().allow(null).messages({
    "string.base": "Name must be a string",
    "string.max": "Name cannot exceed 200 characters",
  }),
  description: Joi.string().trim().optional().allow(null).messages({
    "string.base": "Description must be a string",
  }),
});

export const CreateLenderProductSchema = Joi.object({
  lender_id: Joi.string().uuid().required().messages({
    "string.base": "Lender ID must be a string",
    "string.uuid": "Lender ID must be a valid UUID",
    "any.required": "Lender ID is required",
  }),

  financing_type_id: Joi.string().uuid().optional().allow(null).messages({
    "string.base": "Financing type ID must be a string",
    "string.uuid": "Financing type ID must be a valid UUID",
  }),

  product_code: Joi.string().trim().max(50).optional().allow(null).messages({
    "string.base": "Product code must be a string",
    "string.max": "Product code cannot exceed 50 characters",
  }),

  term_months: Joi.number().integer().min(0).max(600).optional().allow(null).messages({
    "number.base": "Term months must be a number",
    "number.integer": "Term months must be an integer",
    "number.min": "Term months cannot be negative",
    "number.max": "Term months cannot exceed 600 (50 years)",
  }),

  tenor_min: Joi.number().integer().min(0).max(600).optional().allow(null).messages({
    "number.base": "Tenor min must be a number",
    "number.integer": "Tenor min must be an integer",
    "number.min": "Tenor min cannot be negative",
    "number.max": "Tenor min cannot exceed 600 (50 years)",
  }),

  tenor_max: Joi.number().integer().min(0).max(600).optional().allow(null).messages({
    "number.base": "Tenor max must be a number",
    "number.integer": "Tenor max must be an integer",
    "number.min": "Tenor max cannot be negative",
    "number.max": "Tenor max cannot exceed 600 (50 years)",
  }),

  rate_type: Joi.string().valid('fixed', 'variable', 'mixed').required().messages({
    "any.only": "Rate type must be one of: fixed, variable, mixed",
    "any.required": "Rate type is required",
  }),

  headline_range_min_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Headline range min must be a number",
    "number.min": "Headline range min cannot be negative",
    "number.max": "Headline range min cannot exceed 100%",
  }),

  headline_range_max_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Headline range max must be a number",
    "number.min": "Headline range max cannot be negative",
    "number.max": "Headline range max cannot exceed 100%",
  }),

  min_downpayment_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Min downpayment must be a number",
    "number.min": "Min downpayment cannot be negative",
    "number.max": "Min downpayment cannot exceed 100%",
  }),

  max_ltv_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Max LTV must be a number",
    "number.min": "Max LTV cannot be negative",
    "number.max": "Max LTV cannot exceed 100%",
  }),

  early_settlement_rules: Joi.object().optional().allow(null).messages({
    "object.base": "Early settlement rules must be an object",
  }),

  is_active: Joi.boolean().default(true).messages({
    "boolean.base": "Is active must be a boolean",
  }),

  translations: Joi.array().items(translationSchema).optional().messages({
    "array.base": "Translations must be an array",
  }),
}).options({ allowUnknown: false });

export const UpdateLenderProductSchema = Joi.object({
  lender_id: Joi.string().uuid().optional().messages({
    "string.base": "Lender ID must be a string",
    "string.uuid": "Lender ID must be a valid UUID",
  }),

  financing_type_id: Joi.string().uuid().optional().allow(null).messages({
    "string.base": "Financing type ID must be a string",
    "string.uuid": "Financing type ID must be a valid UUID",
  }),

  product_code: Joi.string().trim().max(50).optional().allow(null).messages({
    "string.base": "Product code must be a string",
    "string.max": "Product code cannot exceed 50 characters",
  }),

  term_months: Joi.number().integer().min(0).max(600).optional().allow(null).messages({
    "number.base": "Term months must be a number",
    "number.integer": "Term months must be an integer",
    "number.min": "Term months cannot be negative",
    "number.max": "Term months cannot exceed 600 (50 years)",
  }),

  tenor_min: Joi.number().integer().min(0).max(600).optional().allow(null).messages({
    "number.base": "Tenor min must be a number",
    "number.integer": "Tenor min must be an integer",
    "number.min": "Tenor min cannot be negative",
    "number.max": "Tenor min cannot exceed 600 (50 years)",
  }),

  tenor_max: Joi.number().integer().min(0).max(600).optional().allow(null).messages({
    "number.base": "Tenor max must be a number",
    "number.integer": "Tenor max must be an integer",
    "number.min": "Tenor max cannot be negative",
    "number.max": "Tenor max cannot exceed 600 (50 years)",
  }),

  rate_type: Joi.string().valid('fixed', 'variable', 'mixed').optional().messages({
    "any.only": "Rate type must be one of: fixed, variable, mixed",
  }),

  headline_range_min_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Headline range min must be a number",
    "number.min": "Headline range min cannot be negative",
    "number.max": "Headline range min cannot exceed 100%",
  }),

  headline_range_max_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Headline range max must be a number",
    "number.min": "Headline range max cannot be negative",
    "number.max": "Headline range max cannot exceed 100%",
  }),

  min_downpayment_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Min downpayment must be a number",
    "number.min": "Min downpayment cannot be negative",
    "number.max": "Min downpayment cannot exceed 100%",
  }),

  max_ltv_pct: Joi.number().precision(3).min(0).max(100).optional().allow(null).messages({
    "number.base": "Max LTV must be a number",
    "number.min": "Max LTV cannot be negative",
    "number.max": "Max LTV cannot exceed 100%",
  }),

  early_settlement_rules: Joi.object().optional().allow(null).messages({
    "object.base": "Early settlement rules must be an object",
  }),

  is_active: Joi.boolean().optional().messages({
    "boolean.base": "Is active must be a boolean",
  }),

  translations: Joi.array().items(translationSchema).optional().messages({
    "array.base": "Translations must be an array",
  }),
}).options({ allowUnknown: false });

export const GetLenderProductByIdSchema = Joi.object({
  id: Joi.string().uuid().required().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
    "any.required": "Lender product ID is required",
  }),
}).options({ allowUnknown: false });

export const GetAllLenderProductsSchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1).messages({
    "number.base": "Page must be a number",
    "number.integer": "Page must be an integer",
    "number.min": "Page must be at least 1",
  }),

  limit: Joi.number().integer().min(1).max(100).optional().default(10).messages({
    "number.base": "Limit must be a number",
    "number.integer": "Limit must be an integer",
    "number.min": "Limit must be at least 1",
    "number.max": "Limit cannot exceed 100",
  }),

  lender_id: Joi.string().uuid().optional().messages({
    "string.base": "Lender ID must be a string",
    "string.uuid": "Lender ID must be a valid UUID",
  }),

  financing_type_id: Joi.string().uuid().optional().messages({
    "string.base": "Financing type ID must be a string",
    "string.uuid": "Financing type ID must be a valid UUID",
  }),

  is_active: Joi.boolean().optional().messages({
    "boolean.base": "Is active must be a boolean",
  }),
}).options({ allowUnknown: false });

export const GetLenderProductsByLenderSchema = Joi.object({
  lender_id: Joi.string().uuid().required().messages({
    "string.base": "Lender ID must be a string",
    "string.uuid": "Lender ID must be a valid UUID",
    "any.required": "Lender ID is required",
  }),
}).options({ allowUnknown: false });

export const BulkCreateLenderProductsSchema = Joi.object({
  products: Joi.array().items(CreateLenderProductSchema).min(1).max(50).required().messages({
    "array.base": "Products must be an array",
    "array.min": "At least 1 product is required",
    "array.max": "Cannot create more than 50 products at once",
    "any.required": "Products array is required",
  }),
}).options({ allowUnknown: false });