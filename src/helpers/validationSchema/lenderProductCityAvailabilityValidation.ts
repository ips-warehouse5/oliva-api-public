import Joi from "joi";

export const CreateLenderProductCityAvailabilitySchema = Joi.object({
  lender_product_id: Joi.string().uuid().required().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
    "any.required": "Lender product ID is required",
  }),

  city_id: Joi.string().uuid().required().messages({
    "string.base": "City ID must be a string",
    "string.uuid": "City ID must be a valid UUID",
    "any.required": "City ID is required",
  }),

  is_active: Joi.boolean().optional().default(true).messages({
    "boolean.base": "Is active must be a boolean",
  }),
}).options({ allowUnknown: false });

export const UpdateLenderProductCityAvailabilitySchema = Joi.object({
  lender_product_id: Joi.string().uuid().optional().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
  }),

  city_id: Joi.string().uuid().optional().messages({
    "string.base": "City ID must be a string",
    "string.uuid": "City ID must be a valid UUID",
  }),

  is_active: Joi.boolean().optional().messages({
    "boolean.base": "Is active must be a boolean",
  }),
}).options({ allowUnknown: false });

export const GetLenderProductCityAvailabilityByIdSchema = Joi.object({
  id: Joi.string().uuid().required().messages({
    "string.base": "Lender product city availability ID must be a string",
    "string.uuid": "Lender product city availability ID must be a valid UUID",
    "any.required": "Lender product city availability ID is required",
  }),
}).options({ allowUnknown: false });

export const GetAllLenderProductCityAvailabilitiesSchema = Joi.object({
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

  is_active: Joi.boolean().optional().messages({
    "boolean.base": "Is active must be a boolean",
  }),

  lender_product_id: Joi.string().uuid().optional().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
  }),

  city_id: Joi.string().uuid().optional().messages({
    "string.base": "City ID must be a string",
    "string.uuid": "City ID must be a valid UUID",
  }),
}).options({ allowUnknown: false });

export const GetAvailabilitiesByCitySchema = Joi.object({
  city_id: Joi.string().uuid().required().messages({
    "string.base": "City ID must be a string",
    "string.uuid": "City ID must be a valid UUID",
    "any.required": "City ID is required",
  }),
}).options({ allowUnknown: false });

export const GetAvailabilitiesByLenderProductSchema = Joi.object({
  lender_product_id: Joi.string().uuid().required().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
    "any.required": "Lender product ID is required",
  }),
}).options({ allowUnknown: false });

export const BulkCreateLenderProductCityAvailabilitiesSchema = Joi.object({
  availabilities: Joi.array()
    .items(
      Joi.object({
        lender_product_id: Joi.string().uuid().required().messages({
          "string.base": "Lender product ID must be a string",
          "string.uuid": "Lender product ID must be a valid UUID",
          "any.required": "Lender product ID is required",
        }),

        city_id: Joi.string().uuid().required().messages({
          "string.base": "City ID must be a string",
          "string.uuid": "City ID must be a valid UUID",
          "any.required": "City ID is required",
        }),

        is_active: Joi.boolean().optional().default(true).messages({
          "boolean.base": "Is active must be a boolean",
        }),
      }).options({ allowUnknown: false })
    )
    .min(1)
    .max(100)
    .required()
    .messages({
      "array.base": "Availabilities must be an array",
      "array.min": "At least one availability is required",
      "array.max": "Cannot create more than 100 availabilities at once",
      "any.required": "Availabilities array is required",
    }),
}).options({ allowUnknown: false });