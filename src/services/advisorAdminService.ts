import { Op } from "sequelize";
import { db } from "../models";
import {
  findAllAdvisors,
  findOneAdvisor,
  createAdvisor,
  updateAdvisor,
  deleteAdvisor,
} from "../repositories/AdvisorsRepository";
import {
  findAllAdvisorTranslations,
  createAdvisorTranslation,
  updateAdvisorTranslation,
  deleteAdvisorTranslation,
} from "../repositories/AdvisorTranslationsRepository";
import {
  findAllAdvisorFinancingTypes,
  createAdvisorFinancingType,
  deleteAdvisorFinancingType,
  findOneAdvisorFinancingType,
} from "../repositories/AdvisorFinancingTypeRepository";

/**
 * Get all advisors with pagination and filtering
 */
export const getAllAdvisorsService = async (params: {
  page?: number;
  limit?: number;
  is_active?: boolean;
  search?: string;
}) => {
  const { page = 1, limit = 10, is_active, search } = params;
  const offset = (page - 1) * limit;

  const whereClause: any = {
    deleted_at: null,
  };

  if (is_active !== undefined) {
    whereClause.is_active = is_active;
  }

  if (search) {
    whereClause.full_name = {
      [Op.iLike]: `%${search}%`,
    };
  }

  const { rows, count } = await findAllAdvisors({
    where: whereClause,
    include: [
      {
        model: db.AdvisorTranslations,
        as: "translations",
        required: false,
        include: [
          {
            model: db.Language,
            as: "language",
            attributes: ["id", "name", "code"],
          },
        ],
      },
      {
        model: db.AdvisorFinancingType,
        as: "financingTypes",
        required: false,
        include: [
          {
            model: db.FinancingTypes,
            as: "financingType",
            attributes: ["id", "slug"],
            include: [
              {
                model: db.FinancingTypeLang,
                as: "translations",
                required: false,
              },
            ],
          },
        ],
      },
    ],
    limit,
    offset,
    order: [["created_at", "DESC"]],
  });

  return {
    advisors: rows,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      totalItems: count,
      itemsPerPage: limit,
    },
  };
};

/**
 * Get advisor by ID
 */
export const getAdvisorByIdService = async (id: string) => {
  const advisor = await findOneAdvisor({
    where: { id, deleted_at: null },
    include: [
      {
        model: db.AdvisorTranslations,
        as: "translations",
        required: false,
        include: [
          {
            model: db.Language,
            as: "language",
            attributes: ["id", "name", "code"],
          },
        ],
      },
      {
        model: db.AdvisorFinancingType,
        as: "financingTypes",
        required: false,
        include: [
          {
            model: db.FinancingTypes,
            as: "financingType",
            attributes: ["id", "slug"],
            include: [
              {
                model: db.FinancingTypeLang,
                as: "translations",
                required: false,
              },
            ],
          },
        ],
      },
    ],
  });

  if (!advisor) {
    throw new Error("Advisor not found");
  }

  return advisor;
};

/**
 * Create new advisor with translations and financing types
 */
export const createAdvisorService = async (data: {
  full_name: string;
  typical_response_sla?: string;
  avatar_url?: string;
  is_active?: boolean;
  translations?: Array<{
    lang_id: string;
    name?: string;
    title?: string;
    headline_kpi?: string;
    bio?: string;
  }>;
  financing_type_ids?: string[];
}) => {
  const t = await db.sequelize.transaction();

  try {
    // Create advisor
    const advisor = await createAdvisor(
      {
        full_name: data.full_name,
        typical_response_sla: data.typical_response_sla,
        avatar_url: data.avatar_url,
        is_active: data.is_active ?? true,
      },
      { transaction: t }
    );

    // Create translations if provided
    if (data.translations && data.translations.length > 0) {
      for (const translation of data.translations) {
        await createAdvisorTranslation(
          {
            advisor_id: advisor.id,
            lang_id: translation.lang_id,
            name: translation.name,
            title: translation.title,
            headline_kpi: translation.headline_kpi,
            bio: translation.bio,
          },
          { transaction: t }
        );
      }
    }

    // Assign financing types if provided
    if (data.financing_type_ids && data.financing_type_ids.length > 0) {
      for (const financingTypeId of data.financing_type_ids) {
        await createAdvisorFinancingType(
          {
            advisor_id: advisor.id,
            financing_type_id: financingTypeId,
            is_default: false,
          },
          { transaction: t }
        );
      }
    }

    await t.commit();

    // Fetch complete advisor data
    return await getAdvisorByIdService(advisor.id);
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Update advisor with translations and financing types
 */
export const updateAdvisorService = async (
  id: string,
  data: {
    full_name?: string;
    typical_response_sla?: string;
    avatar_url?: string;
    is_active?: boolean;
    translations?: Array<{
      lang_id: string;
      name?: string;
      title?: string;
      headline_kpi?: string;
      bio?: string;
    }>;
    financing_type_ids?: string[];
  }
) => {
  const t = await db.sequelize.transaction();

  try {
    // Check if advisor exists
    const advisor = await findOneAdvisor({
      where: { id, deleted_at: null },
      transaction: t,
    });

    if (!advisor) {
      throw new Error("Advisor not found");
    }

    // Update advisor basic info
    const updateData: any = {};
    if (data.full_name !== undefined) updateData.full_name = data.full_name;
    if (data.typical_response_sla !== undefined)
      updateData.typical_response_sla = data.typical_response_sla;
    if (data.avatar_url !== undefined) updateData.avatar_url = data.avatar_url;
    if (data.is_active !== undefined) updateData.is_active = data.is_active;

    if (Object.keys(updateData).length > 0) {
      await updateAdvisor(updateData, {
        where: { id },
        transaction: t,
      });
    }

    // Update translations if provided
    if (data.translations && data.translations.length > 0) {
      for (const translation of data.translations) {
        const existingTranslation = await db.AdvisorTranslations.findOne({
          where: {
            advisor_id: id,
            lang_id: translation.lang_id,
          },
          transaction: t,
        });

        if (existingTranslation) {
          // Update existing translation
          await updateAdvisorTranslation(
            {
              name: translation.name,
              title: translation.title,
              headline_kpi: translation.headline_kpi,
              bio: translation.bio,
            },
            {
              where: { id: existingTranslation.id },
              transaction: t,
            }
          );
        } else {
          // Create new translation
          await createAdvisorTranslation(
            {
              advisor_id: id,
              lang_id: translation.lang_id,
              name: translation.name,
              title: translation.title,
              headline_kpi: translation.headline_kpi,
              bio: translation.bio,
            },
            { transaction: t }
          );
        }
      }
    }

    // Update financing types if provided
    if (data.financing_type_ids !== undefined) {
      // Remove all existing associations
      await db.AdvisorFinancingType.destroy({
        where: { advisor_id: id },
        transaction: t,
        force: true,
      });

      // Create new associations
      if (data.financing_type_ids.length > 0) {
        for (const financingTypeId of data.financing_type_ids) {
          await createAdvisorFinancingType(
            {
              advisor_id: id,
              financing_type_id: financingTypeId,
              is_default: false,
            },
            { transaction: t }
          );
        }
      }
    }

    await t.commit();

    // Fetch complete updated advisor data
    return await getAdvisorByIdService(id);
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Delete advisor (soft delete)
 */
export const deleteAdvisorService = async (id: string) => {
  const advisor = await findOneAdvisor({
    where: { id, deleted_at: null },
  });

  if (!advisor) {
    throw new Error("Advisor not found");
  }

  await deleteAdvisor({
    where: { id },
  });

  return { message: "Advisor deleted successfully" };
};

/**
 * Assign financing type to advisor
 */
export const assignFinancingTypeService = async (data: {
  advisor_id: string;
  financing_type_id: string;
  is_default?: boolean;
}) => {
  // Check if advisor exists
  const advisor = await findOneAdvisor({
    where: { id: data.advisor_id, deleted_at: null },
  });

  if (!advisor) {
    throw new Error("Advisor not found");
  }

  // Check if financing type exists
  const financingType = await db.FinancingTypes.findOne({
    where: { id: data.financing_type_id, deleted_at: null },
  });

  if (!financingType) {
    throw new Error("Financing type not found");
  }

  // Check if already assigned
  const existing = await findOneAdvisorFinancingType({
    where: {
      advisor_id: data.advisor_id,
      financing_type_id: data.financing_type_id,
      deleted_at: null,
    },
  });

  if (existing) {
    throw new Error("Financing type already assigned to this advisor");
  }

  // Create assignment
  const assignment = await createAdvisorFinancingType({
    advisor_id: data.advisor_id,
    financing_type_id: data.financing_type_id,
    is_default: data.is_default ?? false,
  });

  return assignment;
};

/**
 * Remove financing type from advisor
 */
export const removeFinancingTypeService = async (data: {
  advisor_id: string;
  financing_type_id: string;
}) => {
  const assignment = await findOneAdvisorFinancingType({
    where: {
      advisor_id: data.advisor_id,
      financing_type_id: data.financing_type_id,
      deleted_at: null,
    },
  });

  if (!assignment) {
    throw new Error("Assignment not found");
  }

  await deleteAdvisorFinancingType({
    where: { id: assignment.id },
  });

  return { message: "Financing type removed from advisor successfully" };
};

/**
 * Bulk assign financing types to advisor
 */
export const bulkAssignFinancingTypesService = async (data: {
  advisor_id: string;
  financing_type_ids: string[];
}) => {
  const t = await db.sequelize.transaction();

  try {
    // Check if advisor exists
    const advisor = await findOneAdvisor({
      where: { id: data.advisor_id, deleted_at: null },
      transaction: t,
    });

    if (!advisor) {
      throw new Error("Advisor not found");
    }

    // Remove all existing assignments
    await db.AdvisorFinancingType.destroy({
      where: { advisor_id: data.advisor_id },
      transaction: t,
      force: true,
    });

    // Create new assignments
    const assignments = [];
    for (const financingTypeId of data.financing_type_ids) {
      const assignment = await createAdvisorFinancingType(
        {
          advisor_id: data.advisor_id,
          financing_type_id: financingTypeId,
          is_default: false,
        },
        { transaction: t }
      );
      assignments.push(assignment);
    }

    await t.commit();

    return {
      message: "Financing types assigned successfully",
      assignments,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};
