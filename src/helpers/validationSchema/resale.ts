import Joi from "joi";

export const ListingIdParam = Joi.object({
  id: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "any.required": "Listing id is required",
    "string.guid": "Listing id must be a valid UUID",
  }),
});
