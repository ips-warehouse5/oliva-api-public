import { db } from "../models";

const { DocumentTypeTranslations } = db;

const findOneDocumentTypeTranslation = (args: any) => {
  return DocumentTypeTranslations.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllDocumentTypeTranslations = (args: any) => {
  return DocumentTypeTranslations.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createDocumentTypeTranslation = (args: any, otherArgs?: any) => {
  return DocumentTypeTranslations.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateDocumentTypeTranslation = (data: any, args: any) => {
  return DocumentTypeTranslations.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const documentTypeTranslationsFindAndCountAll = (data: any) => {
  return DocumentTypeTranslations.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByDocumentTypeId = (documentTypeId: string, args?: any) => {
  return DocumentTypeTranslations.findAll({
    where: {
      document_type_id: documentTypeId,
    },
    include: [
      {
        model: db.Language,
        as: "language",
      },
    ],
    ...(args ? { ...args } : {}),
  });
};

const findByLanguageCode = (languageCode: string, args?: any) => {
  return DocumentTypeTranslations.findAll({
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.Language,
        as: "language",
        where: { code: languageCode },
        required: true,
      },
    ],
    ...(args ? { ...args } : {}),
  });
};

const findByDocumentTypeIdAndLanguage = (documentTypeId: string, languageCode: string) => {
  return DocumentTypeTranslations.findOne({
    where: {
      document_type_id: documentTypeId,
    },
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.Language,
        as: "language",
        where: { code: languageCode },
        required: true,
      },
    ],
  });
};

const bulkCreateDocumentTypeTranslations = (data: any[], otherArgs?: any) => {
  return DocumentTypeTranslations.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const deleteDocumentTypeTranslation = (args: any) => {
  return DocumentTypeTranslations.destroy({
    ...(args ? { ...args } : {}),
  });
};

const deleteByDocumentTypeId = (documentTypeId: string) => {
  return DocumentTypeTranslations.destroy({
    where: {
      document_type_id: documentTypeId,
    },
  });
};

const findWithAssociations = (args?: any) => {
  return DocumentTypeTranslations.findAll({
    include: [
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.Language,
        as: "language",
      },
    ],
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneDocumentTypeTranslation,
  findAllDocumentTypeTranslations,
  createDocumentTypeTranslation,
  updateDocumentTypeTranslation,
  documentTypeTranslationsFindAndCountAll,
  findByDocumentTypeId,
  findByLanguageCode,
  findByDocumentTypeIdAndLanguage,
  bulkCreateDocumentTypeTranslations,
  deleteDocumentTypeTranslation,
  deleteByDocumentTypeId,
  findWithAssociations,
};
