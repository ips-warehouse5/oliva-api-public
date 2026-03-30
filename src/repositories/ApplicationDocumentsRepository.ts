import { db } from "../models";

const { ApplicationDocuments } = db;

const findOneApplicationDocument = (args: any) => {
  return ApplicationDocuments.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllApplicationDocuments = (args: any) => {
  return ApplicationDocuments.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createApplicationDocument = (args: any, otherArgs?: any) => {
  return ApplicationDocuments.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateApplicationDocuments = (documents: any[], otherArgs?: any) => {
  return ApplicationDocuments.bulkCreate(documents, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateApplicationDocument = (data: any, args: any) => {
  return ApplicationDocuments.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteApplicationDocument = (args: any) => {
  return ApplicationDocuments.destroy({
    ...(args ? { ...args } : {}),
  });
};

const applicationDocumentsFindAndCountAll = (data: any) => {
  return ApplicationDocuments.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findDocumentsByApplication = (applicationId: string) => {
  return ApplicationDocuments.findAll({
    where: {
      application_id: applicationId,
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.User,
        as: "verifier",
        attributes: ["id", "first_name", "last_name", "email"],
      },
    ],
    order: [["uploaded_at", "DESC"]],
  });
};

const findDocumentsByType = (applicationId: string, documentTypeId: string) => {
  return ApplicationDocuments.findAll({
    where: {
      application_id: applicationId,
      document_type_id: documentTypeId,
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
    ],
    order: [["uploaded_at", "DESC"]],
  });
};

const countDocumentsByApplication = (applicationId: string) => {
  return ApplicationDocuments.count({
    where: {
      application_id: applicationId,
      deleted_at: null,
    },
  });
};

const findDocumentWithFile = (documentId: string) => {
  return ApplicationDocuments.findOne({
    where: { id: documentId },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.FinancingApplications,
        as: "application",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.User,
        as: "verifier",
        attributes: ["id", "first_name", "last_name", "email"],
      },
    ],
  });
};

const findByStatus = (status: string, args?: any) => {
  return ApplicationDocuments.findAll({
    where: {
      status: status,
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.FinancingApplications,
        as: "application",
      },
    ],
    order: [["uploaded_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByDocumentTypeId = (documentTypeId: string, args?: any) => {
  return ApplicationDocuments.findAll({
    where: {
      document_type_id: documentTypeId,
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.FinancingApplications,
        as: "application",
      },
    ],
    order: [["uploaded_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findPendingVerification = (args?: any) => {
  return ApplicationDocuments.findAll({
    where: {
      status: 'uploaded',
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.FinancingApplications,
        as: "application",
        include: [
          {
            model: db.User,
            as: "user",
            attributes: ["id", "first_name", "last_name", "email"],
          },
        ],
      },
    ],
    order: [["uploaded_at", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findVerifiedDocuments = (args?: any) => {
  return ApplicationDocuments.findAll({
    where: {
      status: 'verified',
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.User,
        as: "verifier",
        attributes: ["id", "first_name", "last_name", "email"],
      },
    ],
    order: [["verified_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findRejectedDocuments = (args?: any) => {
  return ApplicationDocuments.findAll({
    where: {
      status: 'rejected',
      deleted_at: null,
    },
    include: [
      {
        model: db.Files,
        as: "file",
      },
      {
        model: db.DocumentTypes,
        as: "documentType",
      },
      {
        model: db.User,
        as: "verifier",
        attributes: ["id", "first_name", "last_name", "email"],
      },
    ],
    order: [["verified_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneApplicationDocument,
  findAllApplicationDocuments,
  createApplicationDocument,
  bulkCreateApplicationDocuments,
  updateApplicationDocument,
  deleteApplicationDocument,
  applicationDocumentsFindAndCountAll,
  findDocumentsByApplication,
  findDocumentsByType,
  countDocumentsByApplication,
  findDocumentWithFile,
  findByStatus,
  findByDocumentTypeId,
  findPendingVerification,
  findVerifiedDocuments,
  findRejectedDocuments,
};