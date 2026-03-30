import Joi from "joi";

export const UploadApplicationDocumentSchema = Joi.object({
  document_type_id: Joi.string()
    .uuid()
    .required()
    .messages({
      "string.base": "Document type ID must be a string",
      "string.uuid": "Document type ID must be a valid UUID",
      "any.required": "Document type ID is required",
    }),

  document_requirement_id: Joi.string()
    .uuid()
    .optional()
    .allow(null, "")
    .messages({
      "string.base": "Document requirement ID must be a string",
      "string.uuid": "Document requirement ID must be a valid UUID",
    }),
}).options({ allowUnknown: true }); // Allow file field from multer

export const ApplicationIdParamSchema = Joi.object({
  applicationId: Joi.string()
    .uuid()
    .required()
    .messages({
      "string.base": "Application ID must be a string",
      "string.uuid": "Application ID must be a valid UUID",
      "any.required": "Application ID is required",
    }),
});

export const DocumentIdParamSchema = Joi.object({
  applicationId: Joi.string()
    .uuid()
    .required()
    .messages({
      "string.base": "Application ID must be a string",
      "string.uuid": "Application ID must be a valid UUID",
      "any.required": "Application ID is required",
    }),

  documentId: Joi.string()
    .uuid()
    .required()
    .messages({
      "string.base": "Document ID must be a string",
      "string.uuid": "Document ID must be a valid UUID",
      "any.required": "Document ID is required",
    }),
});

export const UploadStandaloneDocumentSchema = Joi.object({
  document_type_id: Joi.string()
    .uuid()
    .required()
    .messages({
      "string.base": "Document type ID must be a string",
      "string.uuid": "Document type ID must be a valid UUID",
      "any.required": "Document type ID is required",
    }),

  document_requirement_id: Joi.string()
    .uuid()
    .optional()
    .allow(null, "")
    .messages({
      "string.base": "Document requirement ID must be a string",
      "string.uuid": "Document requirement ID must be a valid UUID",
    }),
}).options({ allowUnknown: true }); // Allow file field from multer
