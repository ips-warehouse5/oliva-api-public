import Joi from "joi";

// Create advisor validation
export const createAdvisorSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(255).required(),
  typical_response_sla: Joi.string().trim().max(100).optional().allow(null),
  avatar_url: Joi.string().uri().optional().allow(null),
  is_active: Joi.boolean().optional().default(true),
  translations: Joi.array()
    .items(
      Joi.object({
        lang_id: Joi.string().uuid().required(),
        name: Joi.string().trim().max(255).optional().allow(null),
        title: Joi.string().trim().max(255).optional().allow(null),
        headline_kpi: Joi.string().trim().max(500).optional().allow(null),
        bio: Joi.string().trim().optional().allow(null),
      })
    )
    .optional(),
  financing_type_ids: Joi.array().items(Joi.string().uuid()).optional(),
});

// Update advisor validation
export const updateAdvisorSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(255).optional(),
  typical_response_sla: Joi.string().trim().max(100).optional().allow(null),
  avatar_url: Joi.string().uri().optional().allow(null),
  is_active: Joi.boolean().optional(),
  translations: Joi.array()
    .items(
      Joi.object({
        lang_id: Joi.string().uuid().required(),
        name: Joi.string().trim().max(255).optional().allow(null),
        title: Joi.string().trim().max(255).optional().allow(null),
        headline_kpi: Joi.string().trim().max(500).optional().allow(null),
        bio: Joi.string().trim().optional().allow(null),
      })
    )
    .optional(),
  financing_type_ids: Joi.array().items(Joi.string().uuid()).optional(),
}).min(1);

// Get advisor by ID param validation
export const getAdvisorByIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

// Delete advisor param validation
export const deleteAdvisorSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

// Get all advisors query validation
export const getAllAdvisorsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(100).default(10).optional(),
  is_active: Joi.boolean().optional(),
  search: Joi.string().trim().max(255).optional(),
});

// Assign financing type to advisor
export const assignFinancingTypeSchema = Joi.object({
  advisor_id: Joi.string().uuid().required(),
  financing_type_id: Joi.string().uuid().required(),
  is_default: Joi.boolean().optional().default(false),
});

// Remove financing type from advisor
export const removeFinancingTypeSchema = Joi.object({
  advisor_id: Joi.string().uuid().required(),
  financing_type_id: Joi.string().uuid().required(),
});

// Bulk assign financing types
export const bulkAssignFinancingTypesSchema = Joi.object({
  advisor_id: Joi.string().uuid().required(),
  financing_type_ids: Joi.array().items(Joi.string().uuid()).min(1).required(),
});
