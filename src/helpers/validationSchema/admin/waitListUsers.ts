import Joi from "joi";

export const UpdateUserAccessStatus = Joi.object({
    access_status: Joi.boolean().required().messages({
        "any.required": "Access status is required",
    }),
});

export const UpdateUserIsOnboard = Joi.object({
    is_onboard: Joi.boolean().required().messages({
        "any.required": "Is onboard is required",
    }),
});

export const DeleteUserSchema = Joi.object({
    status: Joi.string()
        .valid("inactive", "deleted", "suspended", "blocked")
        .required()
        .messages({
            "any.required": "Status is required",
            "any.only": "Status must be one of: inactive, deleted, suspended, blocked"
        }),
});

export const UserParamsSchema = Joi.object({
    userId: Joi.string()
        .uuid()
        .required()
        .messages({
            "any.required": "User ID is required",
            "string.guid": "User ID must be a valid UUID"
        }),
});
