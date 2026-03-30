import Joi from "joi";

/**
 * Schema for /discovery/top3
 */
export const Top3Schema = Joi.object({
  locale: Joi.string().optional().messages({
    "string.base": "Locale must be a string",
  }),
});

/**
 * Schema for /discovery/affordability
 */
export const AffordabilitySchema = Joi.object({
  budget_min: Joi.number().min(0).optional().messages({
    "number.base": "budget_min must be a number",
    "number.min": "budget_min cannot be negative",
  }),
  budget_max: Joi.number().greater(Joi.ref("budget_min")).optional().messages({
    "number.base": "budget_max must be a number",
    "number.greater": "budget_max must be greater than budget_min",
  }),
  monthly_limit: Joi.number().min(0).optional().messages({
    "number.base": "monthly_limit must be a number",
    "number.min": "monthly_limit cannot be negative",
  }),
  ltv_cap: Joi.number().min(0).optional().messages({
    "number.base": "ltv_cap must be a number",
    "number.min": "ltv_cap cannot be negative",
  }),
  markets: Joi.array().items(Joi.string()).optional().messages({
    "array.base": "markets must be an array of strings",
  }),
  locale: Joi.string().optional(),
});

/**
 * Schema for /listings/search
 */
export const SearchSchema = Joi.object({
  market: Joi.string().optional().messages({
    "string.base": "Market must be a string",
  }),
  price_min: Joi.number().min(0).optional().messages({
    "number.base": "price_min must be a number",
    "number.min": "price_min cannot be negative",
  }),
  price_max: Joi.number()
    .optional()
    .when("price_min", {
      is: Joi.exist(),
      then: Joi.number().greater(Joi.ref("price_min")).messages({
        "number.base": "price_max must be a number",
        "number.greater": "price_max must be greater than price_min",
      }),
      otherwise: Joi.number().min(0).messages({
        "number.base": "price_max must be a number",
        "number.min": "price_max cannot be negative",
      }),
    }),
  yield_min: Joi.number().min(0).optional().messages({
    "number.base": "yield_min must be a number",
    "number.min": "yield_min cannot be negative",
  }),
  typology: Joi.string().optional(),
  q: Joi.string().optional(),
  locale: Joi.string().optional(),
});

/**
 * Schema for /discovery/reasons/:listingId
 */
export const ReasonsSchema = Joi.object({
  listingId: Joi.string().uuid().required().messages({
    "string.guid": "listingId must be a valid UUID",
    "any.required": "listingId is required",
  }),
  locale: Joi.string().optional(),
});

/**
 * Schema for /discovery/events
 */
export const EventSchema = Joi.object({
  type: Joi.string()
    .valid("viewed", "shortlisted", "dismissed", "clicked_contact")
    .required()
    .messages({
      "any.only":
        "type must be one of [viewed, shortlisted, dismissed, clicked_contact]",
      "any.required": "type is required",
    }),
  listing_id: Joi.string().uuid().required().messages({
    "string.guid": "listing_id must be a valid UUID",
    "any.required": "listing_id is required",
  }),
});

/**
 * Schema for /discovery/history
 */
export const HistorySchema = Joi.object({
  limit: Joi.number().integer().min(1).max(50).optional().messages({
    "number.base": "limit must be a number",
    "number.min": "limit must be at least 1",
    "number.max": "limit cannot exceed 50",
  }),
});
