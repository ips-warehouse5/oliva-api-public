import { db } from "../models";
import {
  findAllDocumentTypes,
  findOneDocumentType,
  createDocumentType as createDocType,
  updateDocumentType as updateDocType,
  deleteDocumentType as deleteDocType,
} from "../repositories/DocumentTypesRepository";
import {
  findAllDocumentTypeTranslations,
  createDocumentTypeTranslation,
  updateDocumentTypeTranslation,
  deleteDocumentTypeTranslation,
} from "../repositories/DocumentTypeTranslationsRepository";
import {
  findAllFinancingDocumentRequirements,
  findOneFinancingDocumentRequirement,
  createFinancingDocumentRequirement,
  updateFinancingDocumentRequirement as updateDocRequirement,
  deleteFinancingDocumentRequirement,
  bulkCreateFinancingDocumentRequirements,
} from "../repositories/FinancingDocumentRequirementsRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";

/**
 * Get all document types with translations
 */
export const getAllDocumentTypes = async (
  languageCode: string = "en",
  category?: string
) => {
  const whereClause: any = {};
  if (category) {
    whereClause.category = category;
  }

  const documentTypes = await findAllDocumentTypes({
    where: whereClause,
    include: [
      {
        model: db.DocumentTypeTranslations,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
            where: { code: languageCode },
            required: false,
          },
        ],
      },
    ],
    order: [["category", "ASC"], ["code", "ASC"]],
  });

  return {
    document_types: documentTypes.map((docType: any) => {
      const translation = docType.translations?.[0];
      return {
        id: docType.id,
        code: docType.code,
        category: docType.category,
        icon: docType.icon,
        name: translation?.name || docType.code,
        description: translation?.description || null,
        created_at: docType.created_at,
        updated_at: docType.updated_at,
      };
    }),
    total: documentTypes.length,
    language: languageCode,
  };
};

/**
 * Get document type by ID
 */
export const getDocumentTypeById = async (
  id: string,
  languageCode: string = "en"
) => {
  const documentType = await findOneDocumentType({
    where: { id },
    include: [
      {
        model: db.DocumentTypeTranslations,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
          },
        ],
      },
    ],
  });

  if (!documentType) {
    throw new Error("Document type not found");
  }

  return {
    id: documentType.id,
    code: documentType.code,
    category: documentType.category,
    icon: documentType.icon,
    translations: documentType.translations?.map((t: any) => ({
      language_id: t.language_id,
      language_code: t.language?.code,
      name: t.name,
      description: t.description,
    })) || [],
    created_at: documentType.created_at,
    updated_at: documentType.updated_at,
  };
};

/**
 * Create a new document type
 */
export const createDocumentType = async (data: {
  code: string;
  category: string;
  icon?: string;
  translations?: Array<{
    language_id: string;
    name: string;
    description?: string;
  }>;
}) => {
  const t = await (db.sequelize as any).transaction();

  try {
    // Check if code already exists
    const existing = await findOneDocumentType({
      where: { code: data.code },
      transaction: t,
    });

    if (existing) {
      throw new Error("Document type with this code already exists");
    }

    // Create document type
    const documentType = await createDocType(
      {
        code: data.code,
        category: data.category,
        icon: data.icon || null,
      },
      { transaction: t }
    );

    // Create translations if provided
    if (data.translations && data.translations.length > 0) {
      for (const translation of data.translations) {
        await createDocumentTypeTranslation(
          {
            document_type_id: documentType.id,
            language_id: translation.language_id,
            name: translation.name,
            description: translation.description || null,
          },
          { transaction: t }
        );
      }
    }

    await t.commit();

    return {
      id: documentType.id,
      code: documentType.code,
      category: documentType.category,
      icon: documentType.icon,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Update a document type
 */
export const updateDocumentType = async (
  id: string,
  data: {
    category?: string;
    icon?: string;
    translations?: Array<{
      language_id: string;
      name: string;
      description?: string;
    }>;
  }
) => {
  const t = await (db.sequelize as any).transaction();

  try {
    const documentType = await findOneDocumentType({
      where: { id },
      transaction: t,
    });

    if (!documentType) {
      throw new Error("Document type not found");
    }

    // Update document type
    const updateData: any = {};
    if (data.category !== undefined) updateData.category = data.category;
    if (data.icon !== undefined) updateData.icon = data.icon;

    if (Object.keys(updateData).length > 0) {
      await updateDocType(updateData, {
        where: { id },
        transaction: t,
      });
    }

    // Update translations if provided
    if (data.translations && data.translations.length > 0) {
      for (const translation of data.translations) {
        const existing = await findAllDocumentTypeTranslations({
          where: {
            document_type_id: id,
            language_id: translation.language_id,
          },
          transaction: t,
        });

        if (existing && existing.length > 0) {
          await updateDocumentTypeTranslation(
            {
              name: translation.name,
              description: translation.description || null,
            },
            {
              where: {
                document_type_id: id,
                language_id: translation.language_id,
              },
              transaction: t,
            }
          );
        } else {
          await createDocumentTypeTranslation(
            {
              document_type_id: id,
              language_id: translation.language_id,
              name: translation.name,
              description: translation.description || null,
            },
            { transaction: t }
          );
        }
      }
    }

    await t.commit();

    return {
      id,
      message: "Document type updated successfully",
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Delete a document type
 */
export const deleteDocumentType = async (id: string) => {
  const t = await (db.sequelize as any).transaction();

  try {
    const documentType = await findOneDocumentType({
      where: { id },
      transaction: t,
    });

    if (!documentType) {
      throw new Error("Document type not found");
    }

    // Check if it's being used in any requirements
    const requirements = await findAllFinancingDocumentRequirements({
      where: { document_type_id: id },
      transaction: t,
    });

    if (requirements && requirements.length > 0) {
      throw new Error(
        "Cannot delete document type as it is in use by document requirements"
      );
    }

    // Delete translations
    await deleteDocumentTypeTranslation({
      where: { document_type_id: id },
      transaction: t,
    });

    // Delete document type
    await deleteDocType({
      where: { id },
      transaction: t,
    });

    await t.commit();

    return {
      id,
      message: "Document type deleted successfully",
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Get document requirements with filters
 */
export const getDocumentRequirements = async (filters: {
  financing_type?: string;
  buyer_type?: string;
  document_type_id?: string;
  page?: number;
  limit?: number;
  languageCode?: string;
}) => {
  const {
    financing_type,
    buyer_type,
    document_type_id,
    page = 1,
    limit = 50,
    languageCode = "en",
  } = filters;

  const whereClause: any = {};
  if (financing_type) whereClause.financing_type = financing_type;
  if (buyer_type) whereClause.buyer_type = buyer_type;
  if (document_type_id) whereClause.document_type_id = document_type_id;

  const offset = (page - 1) * limit;

  const { rows, count } = await db.FinancingDocumentRequirements.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
        include: [
          {
            model: db.DocumentTypeTranslations,
            as: "translations",
            include: [
              {
                model: db.Language,
                as: "language",
                where: { code: languageCode },
                required: false,
              },
            ],
          },
        ],
      },
      {
        model: db.RequirementTranslations,
        as: "translations",
        include: [
          {
            model: db.Language,
            as: "language",
            where: { code: languageCode },
            required: false,
          },
        ],
      },
    ],
    order: [
      ["financing_type", "ASC"],
      ["buyer_type", "ASC"],
      ["display_order", "ASC"],
    ],
    limit,
    offset,
  });

  return {
    requirements: rows.map((req: any) => {
      const docTypeTranslation = req.documentType?.translations?.[0];
      const reqTranslation = req.translations?.[0];

      return {
        id: req.id,
        financing_type: req.financing_type,
        buyer_type: req.buyer_type,
        document_type_id: req.document_type_id,
        document_code: req.documentType?.code,
        document_name: docTypeTranslation?.name || req.documentType?.code,
        category: req.documentType?.category,
        icon: req.documentType?.icon,
        is_required: req.is_required,
        quantity: req.quantity,
        display_order: req.display_order,
        help_text: reqTranslation?.help_text || req.help_text,
        created_at: req.created_at,
        updated_at: req.updated_at,
      };
    }),
    pagination: {
      total: count,
      page,
      limit,
      total_pages: Math.ceil(count / limit),
    },
    language: languageCode,
  };
};

/**
 * Create a new document requirement
 */
export const createDocumentRequirement = async (data: {
  financing_type: string;
  buyer_type: string;
  document_type_id: string;
  is_required?: boolean;
  quantity?: number;
  display_order?: number;
  help_text?: string;
}) => {
  const t = await (db.sequelize as any).transaction();

  try {
    // Check if document type exists
    const documentType = await findOneDocumentType({
      where: { id: data.document_type_id },
      transaction: t,
    });

    if (!documentType) {
      throw new Error("Document type not found");
    }

    // Check if requirement already exists
    const existing = await findOneFinancingDocumentRequirement({
      where: {
        financing_type: data.financing_type,
        buyer_type: data.buyer_type,
        document_type_id: data.document_type_id,
      },
      transaction: t,
    });

    if (existing) {
      throw new Error("Document requirement already exists for this combination");
    }

    // Create requirement
    const requirement = await createFinancingDocumentRequirement(
      {
        financing_type: data.financing_type,
        buyer_type: data.buyer_type,
        document_type_id: data.document_type_id,
        is_required: data.is_required ?? true,
        quantity: data.quantity ?? 1,
        display_order: data.display_order ?? 0,
        help_text: data.help_text || null,
      },
      { transaction: t }
    );

    await t.commit();

    return {
      id: requirement.id,
      financing_type: requirement.financing_type,
      buyer_type: requirement.buyer_type,
      document_type_id: requirement.document_type_id,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Bulk create document requirements
 */
export const bulkCreateDocumentRequirements = async (
  requirements: Array<{
    financing_type: string;
    buyer_type: string;
    document_type_id: string;
    is_required?: boolean;
    quantity?: number;
    display_order?: number;
    help_text?: string;
  }>
) => {
  const t = await (db.sequelize as any).transaction();

  try {
    const createdRequirements = await bulkCreateFinancingDocumentRequirements(
      requirements.map((req) => ({
        financing_type: req.financing_type,
        buyer_type: req.buyer_type,
        document_type_id: req.document_type_id,
        is_required: req.is_required ?? true,
        quantity: req.quantity ?? 1,
        display_order: req.display_order ?? 0,
        help_text: req.help_text || null,
      })),
      { transaction: t }
    );

    await t.commit();

    return {
      created: createdRequirements.length,
      requirements: createdRequirements.map((req: any) => ({
        id: req.id,
        financing_type: req.financing_type,
        buyer_type: req.buyer_type,
        document_type_id: req.document_type_id,
      })),
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

/**
 * Update a document requirement
 */
export const updateDocumentRequirement = async (
  id: string,
  data: {
    is_required?: boolean;
    quantity?: number;
    display_order?: number;
    help_text?: string;
  }
) => {
  const requirement = await findOneFinancingDocumentRequirement({
    where: { id },
  });

  if (!requirement) {
    throw new Error("Document requirement not found");
  }

  const updateData: any = {};
  if (data.is_required !== undefined) updateData.is_required = data.is_required;
  if (data.quantity !== undefined) updateData.quantity = data.quantity;
  if (data.display_order !== undefined) updateData.display_order = data.display_order;
  if (data.help_text !== undefined) updateData.help_text = data.help_text;

  await updateDocRequirement(updateData, {
    where: { id },
  });

  return {
    id,
    message: "Document requirement updated successfully",
  };
};

/**
 * Delete a document requirement
 */
export const deleteDocumentRequirement = async (id: string) => {
  const requirement = await findOneFinancingDocumentRequirement({
    where: { id },
  });

  if (!requirement) {
    throw new Error("Document requirement not found");
  }

  await deleteFinancingDocumentRequirement({
    where: { id },
  });

  return {
    id,
    message: "Document requirement deleted successfully",
  };
};
