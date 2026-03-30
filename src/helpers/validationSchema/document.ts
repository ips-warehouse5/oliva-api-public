import Joi from "joi";

export const GetDocumentsByEmploymentStatusSchema = Joi.object({
  employmentStatusId: Joi.string().uuid().required(),
});

export const GetDocumentsByEmploymentStatusWithTranslationsSchema = Joi.object({
  employmentStatusId: Joi.string().uuid().required(),
  financingTypeId: Joi.string().uuid().required(),
});
