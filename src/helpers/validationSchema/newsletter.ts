import Joi from "joi";

export const NewsletterSubscribeSchema = Joi.object({
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .lowercase()
        .messages({
            "string.email": "Please provide a valid email address",
            "string.empty": "Email cannot be empty",
            "any.required": "Email is required",
        }),
});
