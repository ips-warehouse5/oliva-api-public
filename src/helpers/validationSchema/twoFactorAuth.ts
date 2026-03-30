import Joi from "joi";

export const TwoFactorTokenSchema = Joi.object({
  token: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      "string.empty": "2FA token is required",
      "string.length": "2FA token must be exactly 6 digits",
      "string.pattern.base": "2FA token must contain only numbers",
      "any.required": "2FA token is required",
    }),
});
