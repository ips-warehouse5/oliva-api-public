import Joi from "joi";


const paymentPlanItemSchema = Joi.object({
  stage: Joi.string()
    .valid("Down payment", "During construction", "On handover")
    .required()
    .messages({
      "any.only": "Stage must be Down payment, During construction, or On handover",
      "any.required": "Stage is required",
    }),

  percentage: Joi.number()
    .min(0)
    .max(100)
    .required()
    .messages({
      "number.base": "Percentage must be a number",
      "number.min": "Percentage cannot be less than 0",
      "number.max": "Percentage cannot exceed 100",
      "any.required": "Percentage is required",
    }),

  date: Joi.date()
    .iso()
    .required()
    .messages({
      "date.base": "Date must be a valid date",
      "date.format": "Date must be in ISO format",
      "any.required": "Date is required",
    }),
}).unknown(false);


export const RegisterPromotionSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "any.required": "Name is required",
  }),
  code: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Code must be a string",
    "string.empty": "Code cannot be empty",
    "any.required": "Code is required",
  }),
  overview: Joi.string().trim().optional().allow(null).empty("").messages({
    "string.base": "Overview must be a string",
  }),
  developer_id: Joi.string().uuid().trim().required().messages({
    "string.base": "Developer id must be a string",
    "string.empty": "Developer id cannot be empty",
    "any.required": "Developer id is required",
  }),
  area_id: Joi.string().uuid().trim().required().messages({
    "string.base": "Area id must be a string",
    "string.empty": "Area id cannot be empty",
    "any.required": "Area id is required",
  }),
  value_propositions: Joi.array()
    .items(
      Joi.string()
        .trim()
        .min(1)
        .required()
        .messages({
          "string.base": "Each value proposition must be a string",
          "string.empty": "Value proposition cannot be empty",
          "string.min": "Value proposition cannot be empty",
        })
    )
    .min(1)
    .required()
    .messages({
      "array.base": "Value propositions must be an array",
      "array.min": "Value propositions cannot be empty",
      "any.required": "Value propositions is required",
    }),
  payment_plans: Joi.array()
    //.items(paymentPlanItemSchema)
    .min(1)
    .required()
    .messages({
      "array.base": "Payment plans must be an array",
      "array.min": "Payment plans cannot be empty",
      "any.required": "Payment plans is required",
    }),
  city: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "City must be a string",
    "string.empty": "City cannot be empty",
    "any.required": "City is required",
  }),
  country: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Country must be a string",
    "string.empty": "Country cannot be empty",
    "any.required": "Country is required",
  }),
  sales_date: Joi.date().required().messages({
    "date.base": "Sales date must be a date",
    "date.empty": "Sales date cannot be empty",
    "any.required": "Sales date is required",
  }),
  total_units: Joi.number().required().messages({
    "number.base": "Total units must be a number",
    "number.empty": "Total units cannot be empty",
    "any.required": "Total units is required",
  }),
});


export const UpdatePromotionIdParamSchema = Joi.object({
  promotionId: Joi.string().uuid().required(),
});


export const GetAllPromotionSchema = Joi.object({
  page: Joi.number().optional().default(1),
  limit: Joi.number().optional().default(12),
  search: Joi.string().optional().allow().empty(""),
  sortBy: Joi.string().optional().allow().empty(""),
  sortOrder: Joi.string().optional().allow().empty(""),
});