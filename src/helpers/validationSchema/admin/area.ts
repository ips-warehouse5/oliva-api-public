import Joi from "joi";


export const latitude = Joi.number()
  .min(-90)
  .max(90)
  .precision(7)
  .optional()
  .allow(null)
  .empty("")
  .messages({
    "number.base": "Latitude must be a number",
    "number.min": "Latitude must be >= -90",
    "number.max": "Latitude must be <= 90"
  });

export const longitude = Joi.number()
  .min(-180)
  .max(180)
  .precision(7)
  .optional()
  .allow(null)
  .empty("")
  .messages({
    "number.base": "Longitude must be a number",
    "number.min": "Longitude must be >= -180",
    "number.max": "Longitude must be <= 180"
  });

export const RegisterAreaSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),
  code: Joi.string().required().trim().min(2).max(100).messages({
    "string.base": "Code must be a string",
    "string.empty": "Code cannot be empty",
    "string.min": "Code must be at least 2 characters long",
    "string.max": "Code cannot exceed 100 characters",
    "any.required": "Code is required",
  }),
  description: Joi.string().optional().allow(null).empty(""),
  latitude,
  longitude,
  avg_sell_price: Joi.number().optional().allow(null).empty(""),
  avg_sell_price_status: Joi.string().optional().allow(null).empty(""),
  avg_rent_price: Joi.number().optional().allow(null).empty(""),
  avg_rent_price_status: Joi.string().optional().allow(null).empty(""),
  avg_vacancy: Joi.number().optional().allow(null).empty(""),
  avg_vacancy_status: Joi.string().optional().allow(null).empty(""),
});


export const UpdateAreaIdParamSchema = Joi.object({
  areaId: Joi.string().uuid().required(),
});


export const UpdateAreaSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name cannot exceed 100 characters",
    "any.required": "Name is required",
  }),
  code: Joi.string().required().trim().min(2).max(100).messages({
    "string.base": "Code must be a string",
    "string.empty": "Code cannot be empty",
    "string.min": "Code must be at least 2 characters long",
    "string.max": "Code cannot exceed 100 characters",
    "any.required": "Code is required",
  }),
  description: Joi.string().optional().allow(null).empty(""),
  latitude,
  longitude,
  avg_sell_price: Joi.number().optional().allow(null).empty(""),
  avg_sell_price_status: Joi.string().optional().allow(null).empty(""),
  avg_rent_price: Joi.number().optional().allow(null).empty(""),
  avg_rent_price_status: Joi.string().optional().allow(null).empty(""),
  avg_vacancy: Joi.number().optional().allow(null).empty(""),
  avg_vacancy_status: Joi.string().optional().allow(null).empty(""),
});
