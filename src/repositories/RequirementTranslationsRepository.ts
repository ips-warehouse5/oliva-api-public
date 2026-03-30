import { db } from "../models";

const { RequirementTranslations } = db;

const findOneRequirementTranslation = (args: any) => {
  return RequirementTranslations.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllRequirementTranslations = (args: any) => {
  return RequirementTranslations.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createRequirementTranslation = (args: any, otherArgs?: any) => {
  return RequirementTranslations.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateRequirementTranslation = (data: any, args: any) => {
  return RequirementTranslations.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const requirementTranslationsFindAndCountAll = (data: any) => {
  return RequirementTranslations.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByRequirementId = (requirementId: string, args?: any) => {
  return RequirementTranslations.findAll({
    where: {
      requirement_id: requirementId,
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
  return RequirementTranslations.findAll({
    include: [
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

const findByRequirementIdAndLanguage = (requirementId: string, languageCode: string) => {
  return RequirementTranslations.findOne({
    where: {
      requirement_id: requirementId,
    },
    include: [
      {
        model: db.Language,
        as: "language",
        where: { code: languageCode },
        required: true,
      },
    ],
  });
};

const bulkCreateRequirementTranslations = (data: any[], otherArgs?: any) => {
  return RequirementTranslations.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const deleteRequirementTranslation = (args: any) => {
  return RequirementTranslations.destroy({
    ...(args ? { ...args } : {}),
  });
};

const deleteByRequirementId = (requirementId: string) => {
  return RequirementTranslations.destroy({
    where: {
      requirement_id: requirementId,
    },
  });
};

const findWithAssociations = (args?: any) => {
  return RequirementTranslations.findAll({
    include: [
      {
        model: db.Language,
        as: "language",
      },
    ],
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneRequirementTranslation,
  findAllRequirementTranslations,
  createRequirementTranslation,
  updateRequirementTranslation,
  requirementTranslationsFindAndCountAll,
  findByRequirementId,
  findByLanguageCode,
  findByRequirementIdAndLanguage,
  bulkCreateRequirementTranslations,
  deleteRequirementTranslation,
  deleteByRequirementId,
  findWithAssociations,
};
