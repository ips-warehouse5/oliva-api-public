import Joi from "joi";

export const CreateEmploymentStatusSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(2).max(50).required().messages({
    "string.base": "Code must be a string",
    "string.empty": "Code cannot be empty",
    "string.min": "Code must be at least 2 characters long",
    "string.max": "Code cannot exceed 50 characters",
    "any.required": "Code is required",
  }),

  label: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Label must be a string",
    "string.empty": "Label cannot be empty",
    "string.min": "Label must be at least 2 characters long",
    "string.max": "Label cannot exceed 100 characters",
    "any.required": "Label is required",
  }),

  is_active: Joi.boolean().optional().default(true).messages({
    "boolean.base": "Is active must be a boolean",
  }),

  sort_order: Joi.number().integer().min(0).optional().default(0).messages({
    "number.base": "Sort order must be a number",
    "number.integer": "Sort order must be an integer",
    "number.min": "Sort order cannot be negative",
  }),
}).options({ allowUnknown: false });

export const UpdateEmploymentStatusSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(2).max(50).optional().messages({
    "string.base": "Code must be a string",
    "string.empty": "Code cannot be empty",
    "string.min": "Code must be at least 2 characters long",
    "string.max": "Code cannot exceed 50 characters",
  }),

  label: Joi.string().trim().min(2).max(100).optional().messages({
    "string.base": "Label must be a string",
    "string.empty": "Label cannot be empty",
    "string.min": "Label must be at least 2 characters long",
    "string.max": "Label cannot exceed 100 characters",
  }),

  is_active: Joi.boolean().optional().messages({
    "boolean.base": "Is active must be a boolean",
  }),

  sort_order: Joi.number().integer().min(0).optional().messages({
    "number.base": "Sort order must be a number",
    "number.integer": "Sort order must be an integer",
    "number.min": "Sort order cannot be negative",
  }),
}).options({ allowUnknown: false });

export const GetEmploymentStatusByIdSchema = Joi.object({
  id: Joi.string().uuid().required().messages({
    "string.base": "Employment status ID must be a string",
    "string.uuid": "Employment status ID must be a valid UUID",
    "any.required": "Employment status ID is required",
  }),
}).options({ allowUnknown: false });

export const GetAllEmploymentStatusesSchema = Joi.object({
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
}).options({ allowUnknown: false });

export const AddEmploymentStatusToLenderProductSchema = Joi.object({
  lender_product_id: Joi.string().uuid().required().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
    "any.required": "Lender product ID is required",
  }),
  employment_status_id: Joi.string().uuid().required().messages({
    "string.base": "Employment status ID must be a string",
    "string.uuid": "Employment status ID must be a valid UUID",
    "any.required": "Employment status ID is required",
  }),
}).options({ allowUnknown: false });

export const RemoveEmploymentStatusFromLenderProductSchema = Joi.object({
  lender_product_id: Joi.string().uuid().required().messages({
    "string.base": "Lender product ID must be a string",
    "string.uuid": "Lender product ID must be a valid UUID",
    "any.required": "Lender product ID is required",
  }),
  employment_status_id: Joi.string().uuid().required().messages({
    "string.base": "Employment status ID must be a string",
    "string.uuid": "Employment status ID must be a valid UUID",
    "any.required": "Employment status ID is required",
  }),
}).options({ allowUnknown: false });