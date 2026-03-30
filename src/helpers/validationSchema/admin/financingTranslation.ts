import Joi from "joi";

export const CategoryIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const TypeIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const SaveTranslationsSchema = Joi.object({
  translations: Joi.array()
    .items(
      Joi.object({
        lang_id: Joi.string().required(),
        title: Joi.string().required(),
      })
    )
    .min(1)
    .required(),
});

export const CreateFinancingCategorySchema = Joi.object({
  slug: Joi.string().trim().min(1).max(255).optional().allow(null, ""),
  is_active: Joi.boolean().optional(),
});

export const UpdateFinancingCategorySchema = Joi.object({
  slug: Joi.string().trim().min(1).max(255).optional().allow(null, ""),
  is_active: Joi.boolean().optional(),
}).min(1);
