import Joi from "joi";

export const RecoveryPhoneRequestSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  isDebugMode: Joi.boolean().optional(),
});

export const RecoveryPhoneConfirmSchema = Joi.object({
  token: Joi.string().length(64).required().messages({
    "string.base": "Token must be a string",
    "string.length": "Token is invalid",
    "any.required": "Token is required",
  }),
  newPhone: Joi.string()
    .pattern(/^\+[1-9]\d{1,14}$/)
    .required()
    .messages({
      "string.pattern.base":
        "Phone number must be in E.164 format, e.g., +14155552671",
      "any.required": "New phone number is required",
    }),
});

export const RecoveryVerifyOTPSchema = Joi.object({
  token: Joi.string().length(64).required().messages({
    "string.base": "Token must be a string",
    "string.length": "Token is invalid",
    "any.required": "Token is required",
  }),
  phoneNumber: Joi.string()
    .pattern(/^\+?\d{10,15}$/)
    .required()
    .messages({
      "string.pattern.base":
        "Please provide a valid phone number in E.164 format, e.g., +14155552671",
      "any.required": "Phone number is required",
    }),
  otp: Joi.string().length(6).required().messages({
    "string.length": "Please provide a valid 6-digit OTP",
    "any.required": "OTP is required",
  }),
});
