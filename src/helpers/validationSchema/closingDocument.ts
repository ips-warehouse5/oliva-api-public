import Joi from "joi";

export const ClosingDocumentIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const ListByProcessSchema = Joi.object({
  processId: Joi.string().uuid().required(),
});

export const CreateClosingDocumentSchema = Joi.object({
  closing_process_id: Joi.string().uuid().required(),
  type: Joi.string().max(32).required(),
  uploaded_by: Joi.string().uuid().required(),
  url: Joi.string().uri().required(),
  name: Joi.string().optional().allow(null, ""),
  provider_meta: Joi.object().optional(),
});

export const UpdateClosingDocumentSchema = Joi.object({
  url: Joi.string().uri().optional(),
  name: Joi.string().optional().allow(null, ""),
  status: Joi.string()
    .valid("UPLOADED", "VERIFIED", "REJECTED", "SIGNED")
    .optional(),
  provider_meta: Joi.object().optional(),
});
