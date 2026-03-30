import Joi from "joi";

export const UpdateAccountSchema = Joi.object({
  first_name: Joi.string().min(1).max(100).optional(),
  last_name: Joi.string().min(1).max(100).optional(),
  phone: Joi.string().min(5).max(20).optional(),
  language: Joi.string().min(2).max(10).optional(),
  currency: Joi.string().length(3).uppercase().optional(), // ISO 4217 currency codes (USD, AED, etc.)
  country_of_residence: Joi.string().min(2).max(100).optional(),
});

export const UpdateProfileSchema = Joi.object({
  cash_available: Joi.number().integer().min(0).optional(),

  budget_min: Joi.number().integer().min(0).optional(),
  budget_max: Joi.number().integer().min(Joi.ref("budget_min")).optional(),

  monthly_limit: Joi.number().integer().min(0).optional(),
  ltv_cap: Joi.number().min(0).optional(),

  cities: Joi.array().items(Joi.string()).optional(),

  goal: Joi.number().min(0).optional(),
  horizon: Joi.string()
    .valid("short-term", "long-term", "mid-term", "legacy")
    .optional(),

  property_type: Joi.string().optional(),

  locale: Joi.string().length(2).optional(), // e.g. "en", "fr"
});
