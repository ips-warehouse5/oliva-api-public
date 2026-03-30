import Joi from "joi";

export const UploadDocumentSchema = Joi.object({
  document_type_id: Joi.string()
    .uuid()
    .required()
    .messages({
      "string.empty": "Document type ID is required",
      "string.guid": "Document type ID must be a valid UUID",
      "any.required": "Document type ID is required",
    }),
});
