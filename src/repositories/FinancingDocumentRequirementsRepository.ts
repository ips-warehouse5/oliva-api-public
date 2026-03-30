import { db } from "../models";

const { FinancingDocumentRequirements } = db;

const findOneFinancingDocumentRequirement = (args: any) => {
  return FinancingDocumentRequirements.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingDocumentRequirements = (args: any) => {
  return FinancingDocumentRequirements.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingDocumentRequirement = (args: any, otherArgs?: any) => {
  return FinancingDocumentRequirements.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateFinancingDocumentRequirement = (data: any, args: any) => {
  return FinancingDocumentRequirements.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteFinancingDocumentRequirement = (args: any) => {
  return FinancingDocumentRequirements.destroy({
    ...(args ? { ...args } : {}),
  });
};

const financingDocumentRequirementsFindAndCountAll = (data: any) => {
  return FinancingDocumentRequirements.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByFinancingAndBuyerType = (financingType: string, buyerType: string, args?: any) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["display_order", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findRequiredByFinancingAndBuyerType = (financingType: string, buyerType: string, args?: any) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
      is_required: true,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["display_order", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findOptionalByFinancingAndBuyerType = (financingType: string, buyerType: string, args?: any) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
      is_required: false,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["display_order", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByDocumentTypeId = (documentTypeId: string, args?: any) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      document_type_id: documentTypeId,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["financing_type", "ASC"], ["buyer_type", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByFinancingType = (financingType: string, args?: any) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      financing_type: financingType,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["buyer_type", "ASC"], ["display_order", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByBuyerType = (buyerType: string, args?: any) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      buyer_type: buyerType,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["financing_type", "ASC"], ["display_order", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findWithTranslations = (financingType: string, buyerType: string, languageCode: string) => {
  return FinancingDocumentRequirements.findAll({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
    },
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
                required: true,
              },
            ],
            required: false,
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
            required: true,
          },
        ],
        required: false,
      },
    ],
    order: [["display_order", "ASC"]],
  });
};

const bulkCreateFinancingDocumentRequirements = (data: any[], otherArgs?: any) => {
  return FinancingDocumentRequirements.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const deleteByFinancingAndBuyerType = (financingType: string, buyerType: string) => {
  return FinancingDocumentRequirements.destroy({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
    },
  });
};

const countByFinancingAndBuyerType = (financingType: string, buyerType: string) => {
  return FinancingDocumentRequirements.count({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
    },
  });
};

const countRequiredByFinancingAndBuyerType = (financingType: string, buyerType: string) => {
  return FinancingDocumentRequirements.count({
    where: {
      financing_type: financingType,
      buyer_type: buyerType,
      is_required: true,
    },
  });
};

export {
  findOneFinancingDocumentRequirement,
  findAllFinancingDocumentRequirements,
  createFinancingDocumentRequirement,
  updateFinancingDocumentRequirement,
  deleteFinancingDocumentRequirement,
  financingDocumentRequirementsFindAndCountAll,
  findByFinancingAndBuyerType,
  findRequiredByFinancingAndBuyerType,
  findOptionalByFinancingAndBuyerType,
  findByDocumentTypeId,
  findByFinancingType,
  findByBuyerType,
  findWithTranslations,
  bulkCreateFinancingDocumentRequirements,
  deleteByFinancingAndBuyerType,
  countByFinancingAndBuyerType,
  countRequiredByFinancingAndBuyerType,
};
