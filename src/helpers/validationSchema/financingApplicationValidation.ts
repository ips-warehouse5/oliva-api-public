import Joi from "joi";

/**
 * Validation schema for uploading a document to a financing application
 */
export const uploadDocumentSchema = Joi.object({
  document_type_id: Joi.string().uuid().required().messages({
    "string.base": "document_type_id must be a string",
    "string.uuid": "document_type_id must be a valid UUID",
    "any.required": "document_type_id is required",
  }),
  document_requirement_id: Joi.string().uuid().optional().allow(null).messages({
    "string.base": "document_requirement_id must be a string",
    "string.uuid": "document_requirement_id must be a valid UUID",
  }),
});

/**
 * Validation schema for initializing a financing application
 */
export const initializeApplicationSchema = Joi.object({
  lender_product_id: Joi.string().uuid().required().messages({
    "string.base": "lender_product_id must be a string",
    "string.uuid": "lender_product_id must be a valid UUID",
    "any.required": "lender_product_id is required",
  }),
  financing_type_id: Joi.string().uuid().required().messages({
    "string.base": "financing_type_id must be a string",
    "string.uuid": "financing_type_id must be a valid UUID",
    "any.required": "financing_type_id is required",
  }),
  employment_status_id: Joi.string().uuid().required().messages({
    "string.base": "employment_status_id must be a string",
    "string.uuid": "employment_status_id must be a valid UUID",
    "any.required": "employment_status_id is required",
  }),
});

/**
 * Validation schema for updating consent
 */
export const updateConsentSchema = Joi.object({
  consent: Joi.boolean().required().messages({
    "boolean.base": "consent must be a boolean",
    "any.required": "consent is required",
  }),
});

/**
 * Validation schema for application ID parameter
 */
export const applicationIdParamSchema = Joi.object({
  applicationId: Joi.string().uuid().required().messages({
    "string.base": "applicationId must be a string",
    "string.uuid": "applicationId must be a valid UUID",
    "any.required": "applicationId is required",
  }),
});

/**
 * Validation schema for document ID parameter
 */
export const documentIdParamSchema = Joi.object({
  applicationId: Joi.string().uuid().required().messages({
    "string.base": "applicationId must be a string",
    "string.uuid": "applicationId must be a valid UUID",
    "any.required": "applicationId is required",
  }),
  documentId: Joi.string().uuid().required().messages({
    "string.base": "documentId must be a string",
    "string.uuid": "documentId must be a valid UUID",
    "any.required": "documentId is required",
  }),
});
