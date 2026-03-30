import Joi from "joi";

export const CreateAdminNoteSchema = Joi.object({
  closing_process_id: Joi.string().uuid().required(),
  author_id: Joi.string().uuid().required(),
  content: Joi.string().required(),
  visibility: Joi.string().valid("internal", "public").required(),
});

export const ListAdminNotesSchema = Joi.object({
  closing_process_id: Joi.string().uuid().optional(),
  author_id: Joi.string().uuid().optional(),
  limit: Joi.number().integer().min(1).max(500).optional(),
  offset: Joi.number().integer().min(0).optional(),
});
