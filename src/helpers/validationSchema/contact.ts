import Joi from "joi";

export const ContactUsSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  question: Joi.string().min(10).max(1000).required().messages({
    "string.min": "Question must be at least 10 characters long",
    "string.max": "Question must not exceed 1000 characters",
    "any.required": "Question is required",
  }),
});
