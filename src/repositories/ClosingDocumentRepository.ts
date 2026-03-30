import { db } from "../models";

const { ClosingDocument } = db;

const findOneClosingDocument = (args: any) => {
  return ClosingDocument.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findDocumentsByProcessAndType = (processId: string, type: string) => {
  return ClosingDocument.findAll({
    where: { closing_process_id: processId, type },
  });
};

const findAllClosingDocuments = (args: any) => {
  return ClosingDocument.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createClosingDocument = (args: any, otherArgs?: any) => {
  return ClosingDocument.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateClosingDocuments = (rows: any[], otherArgs?: any) => {
  return ClosingDocument.bulkCreate(rows, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateClosingDocument = (data: any, args: any) => {
  return ClosingDocument.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const closingDocumentFindAndCountAll = (data: any) => {
  return ClosingDocument.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneClosingDocument,
  findDocumentsByProcessAndType,
  findAllClosingDocuments,
  createClosingDocument,
  bulkCreateClosingDocuments,
  updateClosingDocument,
  closingDocumentFindAndCountAll,
};
