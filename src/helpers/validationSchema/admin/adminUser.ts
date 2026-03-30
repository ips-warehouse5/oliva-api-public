import Joi from "joi";

export const RegisterAdminSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Please provide a valid email address",
        "any.required": "Email is required",
    }),
    password: Joi.string().min(6).required().messages({
        "any.only": "Password must be accepted",
        "any.required": "Password is required",
    }),
});


export const LoginAdminSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "any.only": "Password must be accepted",
    "any.required": "Password is required",
  }),   
});