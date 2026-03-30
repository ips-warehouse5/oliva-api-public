import { db } from "../models";

const { DocumentTypes } = db;

const findOneDocumentType = (args: any) => {
  return DocumentTypes.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllDocumentTypes = (args: any) => {
  return DocumentTypes.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createDocumentType = (args: any, otherArgs?: any) => {
  return DocumentTypes.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateDocumentType = (data: any, args: any) => {
  return DocumentTypes.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const documentTypesFindAndCountAll = (data: any) => {
  return DocumentTypes.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByCode = (code: string) => {
  return DocumentTypes.findOne({
    where: {
      code: code,
    },
  });
};

const findByCategory = (category: string, args?: any) => {
  return DocumentTypes.findAll({
    where: {
      category: category,
    },
    order: [['code', 'ASC']],
    ...(args ? { ...args } : {}),
  });
};

const bulkCreateDocumentTypes = (data: any[], otherArgs?: any) => {
  return DocumentTypes.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const deleteDocumentType = (args: any) => {
  return DocumentTypes.destroy({
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneDocumentType,
  findAllDocumentTypes,
  createDocumentType,
  updateDocumentType,
  documentTypesFindAndCountAll,
  findByCode,
  findByCategory,
  bulkCreateDocumentTypes,
  deleteDocumentType,
};
