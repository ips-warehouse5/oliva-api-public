import Joi from "joi";

export const SendPhoneOTPSchema = Joi.object({
  phone: Joi.string()
    .min(5)
    .max(20)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.min": "Phone number must be at least 5 characters",
      "string.max": "Phone number must not exceed 20 characters",
      "any.required": "Phone number is required",
    }),
});

export const VerifyPhoneOTPSchema = Joi.object({
  otp: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      "string.empty": "OTP is required",
      "string.length": "OTP must be exactly 6 digits",
      "string.pattern.base": "OTP must contain only numbers",
      "any.required": "OTP is required",
    }),
});
