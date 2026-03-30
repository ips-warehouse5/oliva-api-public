import Joi from "joi";
import { validateSlug } from "@/helpers/validators/slug.validator";

export const latitude = Joi.number()
  .min(-90)
  .max(90)
  .precision(7)
  .optional()
  .allow(null)
  .empty("")
  .messages({
    "number.base": "Latitude must be a number",
    "number.min": "Latitude must be >= -90",
    "number.max": "Latitude must be <= 90"
  });

export const longitude = Joi.number()
  .min(-180)
  .max(180)
  .precision(7)
  .optional()
  .allow(null)
  .empty("")
  .messages({
    "number.base": "Longitude must be a number",
    "number.min": "Longitude must be >= -180",
    "number.max": "Longitude must be <= 180"
  });

export const CreateListingSchema = Joi.object({
  name: Joi.string().required(),
  type: Joi.string().required().valid("RESALE", "OFF_PLAN")
});

export const UpdateListingMediaSchema = Joi.object({
  photos: Joi.array().items(Joi.string().uri()).optional(),
  video_links: Joi.array().items(Joi.string().uri()).optional(),
  floorplans: Joi.array().items(Joi.string().uri()).optional(),
  investment_memo: Joi.string().uri().optional(),
});

export const DeleteListingMediaSchema = Joi.object({
  url: Joi.string().required(),
  type: Joi.string().required().valid("photos", "video_links", "floorplans", "investment_memo"),
});

export const UpdateListingFeesSchema = Joi.object({
  title_fee: Joi.number().optional(),
  valuation_fee: Joi.number().optional(),
  mortgage_fee: Joi.number().optional(),
  brokerage_fee: Joi.number().optional(),
  service_charge: Joi.number().optional(),
  maintenance_fee: Joi.number().optional(),
  sinking_fund: Joi.number().optional(),
  insurance: Joi.number().optional(),
  VAT: Joi.number().optional(),
  corporate_tax: Joi.number().optional(),
  exit_fee: Joi.number().optional(),
  capital_gains_tax: Joi.number().optional(),
});

export const UpdateListingClosingSchema = Joi.object({
  deposit_percent: Joi.number().min(0).max(100).required(),
  deposit_amount: Joi.number().min(0).required(),
});

export const UpdateListingSeoSchema = Joi.object({
  slug: Joi.string().required().messages({
    "string.empty": "Slug is required",
    "any.required": "Slug is required",
  }),
  title: Joi.string().required(),
  description: Joi.string().required(),
  canonical_url: Joi.string().uri().optional().allow(null).empty(""),
  schema_org: Joi.string().optional().allow(null).empty(""),
  permit_number: Joi.string().optional().allow(null).empty(""),
  ded_registration_number: Joi.string().optional().allow(null).empty(""),
  rera_registration_number: Joi.string().optional().allow(null).empty(""),
  brn_number: Joi.string().optional().allow(null).empty(""),
  trakeshi_permit: Joi.string().optional().allow(null).empty(""),
  advisor_id: Joi.string().uuid().optional().allow(null).empty(""),
});

export const UpdateListingStatusSchema = Joi.object({
  status: Joi.string().required().valid("draft", "published", "archived"),
});

export const OverrideListingLabelsSchema = Joi.object({
  labels: Joi.array().items(Joi.string()).min(1).required(),
});

export const UpdateListingFinancialsSchema = Joi.object({
  fees_break_down: Joi.object({
    maintenance_fees: Joi.object({
      service_charge: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      property_management_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      repairs_unkeep_reserve: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      sinking_fund_reserve: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      landlord_insurance: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      vacation_period_utilities: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      vat: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      corporate_tax: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
    }).optional(),

    exit_fees: Joi.object({
      land_department_transfer_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      brokerage_intermediation_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      capital_gains_tax: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      morgage_relesase_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
    }).optional(),

    acquisition_fees: Joi.object({
      land_department_title_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      property_valuation_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      mortgage_pre_approval_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      mortgage_processing_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      mortgage_registration_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
      oliva_intermediation_fee: Joi.alternatives().try(Joi.number(), Joi.string().allow("")).optional(),
    }).optional(),
  }).optional(),

  financial_indicators: Joi.object({
    annual_net_income: Joi.number().optional(),
    net_yield_pct: Joi.number().min(0).optional(),
    noi: Joi.number().optional(),
    cash_on_cash: Joi.number().min(0).optional(),
    dscr: Joi.number().positive().optional(),
    break_even_rent: Joi.number().optional(),
    irr_5yr: Joi.number().optional(),
    equity_multiple: Joi.number().positive().optional(),
    total_cash_day_one: Joi.number().optional(),
    total_cost_including_interest: Joi.number().optional(),
  }).optional(),
});

export const UpdateListingFundamentalsDetailsSchema = Joi.object({

  name: Joi.string().required(),
  type: Joi.string().required().valid("RESALE", "OFF_PLAN"),
  description: Joi.string().optional().allow(null).empty(""),
  asking_price: Joi.number().positive().optional().allow(null).empty(""),
  price_per_sqft: Joi.number().positive().optional().allow(null).empty(""),
  sales_date: Joi.date().optional().allow(null).empty(""),
  annual_net_income: Joi.number().positive().optional().allow(null).empty(""),
  annual_net_yield: Joi.number().positive().optional().allow(null).empty(""),
}).unknown(true);

export const UpdateListingRelationsSchema = Joi.object({
  developer_id: Joi.string().uuid().required(),
  area_id: Joi.string().uuid().required(),
  promotion_id: Joi.string().uuid().required(),
  agent_id: Joi.string().uuid().required(),
  address: Joi.string().optional().allow(null).empty(""),
  built_up_area: Joi.number().positive().optional().allow(null).empty(""),
  beds: Joi.number().integer().positive().optional().allow(null).empty(""),
  latitude: latitude,
  longitude: longitude,
});

export const CheckSlugSchema = Joi.object({
  slug: Joi.string().required().messages({
    "slug.invalid": "Please provide a valid slug",
  })
});