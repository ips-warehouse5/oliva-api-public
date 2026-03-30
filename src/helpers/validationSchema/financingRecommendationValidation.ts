import Joi from "joi";

export const FinancingRecommendationSchema = Joi.object({
  market: Joi.string()
    .length(2)
    .pattern(/^[A-Za-z]{2}$/)
    .required()
    .messages({
      "string.base": "Market must be a string",
      "string.length": "Market must be exactly 2 characters",
      "string.pattern.base": "Market must be a valid 2-letter country code",
      "any.required": "Market is required",
    }),

  residency: Joi.string().valid("res", "nonres").required().messages({
    "string.base": "Residency must be a string",
    "any.only": "Residency must be 'res' or 'nonres'",
    "any.required": "Residency is required",
  }),

  employment: Joi.string()
    .valid("employed", "self", "company")
    .required()
    .messages({
      "string.base": "Employment must be a string",
      "any.only": "Employment must be 'employed', 'self', or 'company'",
      "any.required": "Employment is required",
    }),

  purchase_price: Joi.number()
    .positive()
    .min(1000)
    .max(100000000)
    .required()
    .messages({
      "number.base": "Purchase price must be a number",
      "number.positive": "Purchase price must be positive",
      "number.min": "Purchase price must be at least 1,000",
      "number.max": "Purchase price cannot exceed 100,000,000",
      "any.required": "Purchase price is required",
    }),

  down_payment: Joi.number()
    .positive()
    .min(0)
    .max(Joi.ref("purchase_price"))
    .required()
    .messages({
      "number.base": "Down payment must be a number",
      "number.positive": "Down payment must be positive or zero",
      "number.min": "Down payment cannot be negative",
      "number.max": "Down payment cannot exceed purchase price",
      "any.required": "Down payment is required",
    }),

  tenor_years: Joi.number().integer().min(1).max(50).required().messages({
    "number.base": "Tenor years must be a number",
    "number.integer": "Tenor years must be an integer",
    "number.min": "Tenor years must be at least 1",
    "number.max": "Tenor years cannot exceed 50",
    "any.required": "Tenor years is required",
  }),

  monthly_limit: Joi.number()
    .positive()
    .min(100)
    .max(1000000)
    .optional()
    .messages({
      "number.base": "Monthly limit must be a number",
      "number.positive": "Monthly limit must be positive",
      "number.min": "Monthly limit must be at least 100",
      "number.max": "Monthly limit cannot exceed 1,000,000",
    }),

  ltv_cap: Joi.number().min(1).max(100).optional().messages({
    "number.base": "LTV cap must be a number",
    "number.min": "LTV cap must be at least 1%",
    "number.max": "LTV cap cannot exceed 100%",
  }),

  listing_id: Joi.string().uuid().optional().messages({
    "string.base": "Listing ID must be a string",
    "string.uuid": "Listing ID must be a valid UUID",
  }),
}).options({ allowUnknown: false });
