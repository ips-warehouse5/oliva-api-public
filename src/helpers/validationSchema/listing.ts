import Joi from "joi";
import { validateSlug } from "@/helpers/validators/slug.validator";

export const ListingIdParamSchema = Joi.object({
  id: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "string.base": "Listing id must be a string",
    "string.guid": "Listing id must be a valid UUID",
    "any.required": "Listing id is required",
  }),
});

export const GetListingFinancialsSchema = Joi.object({
  latest: Joi.boolean()
    .optional()
    .description("If true return only the latest financials"),
});

export const GetListingLabelsQuerySchema = Joi.object({
  include_history: Joi.boolean()
    .optional()
    .description("Include historical labels derived from past financials"),
});

export const GetListingCalculatorQuerySchema = Joi.object({
  use_latest: Joi.boolean()
    .optional()
    .description(
      "If true return latest saved CalculatorSession otherwise return template"
    ),
});

export const CreateCalculatorSessionParamsSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateCalculatorSessionSchema = Joi.object({
  input_json: Joi.object().required(),
  output_json: Joi.object().optional(),
});

export const CreateUnitsParamsSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const CreateUnitsBodySchema = Joi.object({
  units: Joi.array()
    .items(
      Joi.object({
        unit_code: Joi.string().required(),
        unit_type: Joi.string().optional(),
        subtype: Joi.string().optional(),
        layout: Joi.object().optional(),
        price: Joi.number().optional(),
        availability_status: Joi.string().optional(),
      })
    )
    .min(1)
    .required(),
});

export const ListingUnitParamsSchema = Joi.object({
  id: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "string.base": "Listing id must be a string",
    "string.guid": "Listing id must be a valid UUID",
    "any.required": "Listing id is required",
  }),
  unitId: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "string.base": "Unit id must be a string",
    "string.guid": "Unit id must be a valid UUID",
    "any.required": "Unit id is required",
  }),
});

export const CommitCalculatorSessionParamsSchema = Joi.object({
  id: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "string.base": "Listing id must be a string",
    "string.guid": "Listing id must be a valid UUID",
    "any.required": "Listing id is required",
  }),
  sessionId: Joi.string().uuid({ version: "uuidv4" }).required().messages({
    "string.base": "Session id must be a string",
    "string.guid": "Session id must be a valid UUID",
    "any.required": "Session id is required",
  }),
});

export const CommitCalculatorSessionSchema = Joi.object({});

export const PreviewCalculatorParamsSchema = Joi.object({
  id: Joi.string().uuid({ version: "uuidv4" }).required(),
});

export const PreviewCalculatorSchema = Joi.object({
  input_json: Joi.object().optional(),
});



export const updateListingFundamentalsDetailsBodySchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const GetListingBySlugQuerySchema = Joi.object({
  slug: Joi.string()
    .required()
    .custom(validateSlug)
    .messages({
      "slug.invalid":
        "Invalid slug format. Use lowercase words separated by hyphens"
    })
});