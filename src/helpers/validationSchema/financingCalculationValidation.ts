import Joi from "joi";

export const financingCalculationSchema = Joi.object({
  purchase_price: Joi.number().positive().required(),
  down_payment: Joi.number().min(0).less(Joi.ref("purchase_price")).required(),
  city_id: Joi.string().uuid().required(), // Updated to UUID validation
  user_id: Joi.string().uuid().optional(),
});

export const financingRecommendationSchema = Joi.object({
  purchase_price: Joi.number().positive().required(),
  down_payment: Joi.number().min(0).required(),
  country_id: Joi.string().uuid().required(), // Updated to UUID validation
  city_id: Joi.string().uuid().required(), // Updated to UUID validation
  employment_status_id: Joi.string().required(),
  monthly_income: Joi.number().min(0).optional(),
  financing_required: Joi.number().min(0).optional(),
  investment_available: Joi.number().min(0).optional(),
  repayment_period: Joi.number().positive().optional(),
  financing_type_id: Joi.string().optional(),
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(100).default(10).optional(),
});

export const singleProductCalculationSchema = Joi.object({
  lender_product_id: Joi.string().uuid().required(),
  purchase_price: Joi.number().positive().required(),
  down_payment: Joi.number().min(0).required(),
  country_id: Joi.string().required(),
  city_id: Joi.string().required(),
  employment_status_id: Joi.string().required(),
  repayment_period: Joi.number().positive().optional(),
});
