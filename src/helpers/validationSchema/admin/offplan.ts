import Joi from "joi";

export const OffPlanIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const UpdateOffPlanTimelineSchema = Joi.object({
  announce_date: Joi.date().iso().optional(),
  sales_date: Joi.date().iso().optional(),
  delivery_date: Joi.date().iso().optional(),
});

export const UpdateOffPlanProjectDetailsSchema = Joi.object({
  developer_name: Joi.string().optional(),
  developer_logo: Joi.string().uri().optional(),
  project_name: Joi.string().optional(),
  description: Joi.string().optional(),
  value_proposition: Joi.array().items(Joi.string()).optional(),
  geo_point: Joi.object().optional(),
  // STANDARDIZED PROPERTY FIELDS
  country: Joi.string().uuid().optional(),
  city: Joi.string().uuid().optional(),
  district: Joi.string().optional(),
  area_sqm: Joi.number().positive().optional(),
  bedrooms: Joi.number().integer().min(0).optional(),
  total_rooms: Joi.number().integer().min(1).optional(),
  price: Joi.number().positive().optional(),
  price_currency: Joi.string().length(3).uppercase().optional(),
});

export const UpdateOffPlanPaymentPlanSchema = Joi.object({
  plans: Joi.array()
    .items(
      Joi.object({
        plan_option: Joi.string().optional(),
        milestones: Joi.array()
          .items(Joi.object({ title: Joi.string().required() }))
          .optional(),
        percentages: Joi.array().items(Joi.number().min(0).max(100)).optional(),
        dates: Joi.array().items(Joi.string().isoDate()).optional(),
      })
    )
    .required(),
});

export const UpdateOffPlanSeoSchema = Joi.object({
  slug: Joi.string().required(),
  meta_title: Joi.string().required(),
  meta_description: Joi.string().required(),
  canonical_url: Joi.string().uri().required(),
  schema_json_ld: Joi.object().optional(),
});

export const UpdateOffPlanMediaSchema = Joi.object({
  photos: Joi.array().items(Joi.string().uri()).optional(),
  video_links: Joi.array().items(Joi.string().uri()).optional(),
  floorplans: Joi.array().items(Joi.string().uri()).optional(),
  investment_memo: Joi.string().uri().optional(),
});

export const OverrideOffPlanLabelsSchema = Joi.object({
  labels: Joi.array().items(Joi.string()).required(),
});
