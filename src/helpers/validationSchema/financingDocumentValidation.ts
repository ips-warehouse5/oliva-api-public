import Joi from "joi";

// Document Type Schemas
export const CreateDocumentTypeSchema = Joi.object({
  code: Joi.string().required().uppercase().trim().max(100)
    .messages({
      "string.empty": "Document code is required",
      "any.required": "Document code is required",
    }),
  category: Joi.string().required().uppercase().trim().max(50)
    .messages({
      "string.empty": "Category is required",
      "any.required": "Category is required",
    }),
  icon: Joi.string().optional().allow(null, "").trim().max(255),
  translations: Joi.array().items(
    Joi.object({
      language_id: Joi.string().uuid().required()
        .messages({
          "string.empty": "Language ID is required",
          "any.required": "Language ID is required",
        }),
      name: Joi.string().required().trim().max(255)
        .messages({
          "string.empty": "Name is required",
          "any.required": "Name is required",
        }),
      description: Joi.string().optional().allow(null, "").trim().max(1000),
    })
  ).optional(),
});

export const UpdateDocumentTypeSchema = Joi.object({
  category: Joi.string().optional().uppercase().trim().max(50),
  icon: Joi.string().optional().allow(null, "").trim().max(255),
  translations: Joi.array().items(
    Joi.object({
      language_id: Joi.string().uuid().required(),
      name: Joi.string().required().trim().max(255),
      description: Joi.string().optional().allow(null, "").trim().max(1000),
    })
  ).optional(),
}).min(1).messages({
  "object.min": "At least one field must be provided for update",
});

// Document Requirement Schemas
export const CreateDocumentRequirementSchema = Joi.object({
  financing_type: Joi.string().required().trim()
    .valid(
      "all-cash-purchase",
      "fixed-residential",
      "variable-residential",
      "commercial-mortgage",
      "lease-rental-based-lending",
      "off-plan-financing",
      "seller-financing",
      "islamic-murabaha",
      "lombard-loan"
    )
    .messages({
      "string.empty": "Financing type is required",
      "any.required": "Financing type is required",
      "any.only": "Invalid financing type",
    }),
  buyer_type: Joi.string().required().uppercase().trim()
    .valid("EMPLOYED", "SELF_EMPLOYED", "COMPANY")
    .messages({
      "string.empty": "Buyer type is required",
      "any.required": "Buyer type is required",
      "any.only": "Invalid buyer type. Must be EMPLOYED, SELF_EMPLOYED, or COMPANY",
    }),
  document_type_id: Joi.string().uuid().required()
    .messages({
      "string.empty": "Document type ID is required",
      "any.required": "Document type ID is required",
    }),
  is_required: Joi.boolean().optional().default(true),
  quantity: Joi.number().integer().min(1).max(100).optional().default(1),
  display_order: Joi.number().integer().min(0).max(999).optional().default(0),
  help_text: Joi.string().optional().allow(null, "").trim().max(500),
});

export const UpdateDocumentRequirementSchema = Joi.object({
  is_required: Joi.boolean().optional(),
  quantity: Joi.number().integer().min(1).max(100).optional(),
  display_order: Joi.number().integer().min(0).max(999).optional(),
  help_text: Joi.string().optional().allow(null, "").trim().max(500),
}).min(1).messages({
  "object.min": "At least one field must be provided for update",
});

export const BulkCreateDocumentRequirementsSchema = Joi.object({
  requirements: Joi.array()
    .items(
      Joi.object({
        financing_type: Joi.string().required().trim()
          .valid(
            "all-cash-purchase",
            "fixed-residential",
            "variable-residential",
            "commercial-mortgage",
            "lease-rental-based-lending",
            "off-plan-financing",
            "seller-financing",
            "islamic-murabaha",
            "lombard-loan"
          ),
        buyer_type: Joi.string().required().uppercase().trim()
          .valid("EMPLOYED", "SELF_EMPLOYED", "COMPANY"),
        document_type_id: Joi.string().uuid().required(),
        is_required: Joi.boolean().optional().default(true),
        quantity: Joi.number().integer().min(1).max(100).optional().default(1),
        display_order: Joi.number().integer().min(0).max(999).optional().default(0),
        help_text: Joi.string().optional().allow(null, "").trim().max(500),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one requirement must be provided",
      "any.required": "Requirements array is required",
    }),
});
