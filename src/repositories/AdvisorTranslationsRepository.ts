import { db } from "../models";

const { AdvisorTranslations } = db;

const findOneAdvisorTranslation = (args: any) => {
  return AdvisorTranslations.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllAdvisorTranslations = (args: any) => {
  return AdvisorTranslations.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createAdvisorTranslation = (args: any, otherArgs?: any) => {
  return AdvisorTranslations.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateAdvisorTranslation = (data: any, args: any) => {
  return AdvisorTranslations.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteAdvisorTranslation = (args: any) => {
  return AdvisorTranslations.destroy({
    ...(args ? { ...args } : {}),
  });
};

const bulkCreateAdvisorTranslations = (data: any[], otherArgs?: any) => {
  return AdvisorTranslations.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const findByAdvisorId = (advisorId: string, args?: any) => {
  return AdvisorTranslations.findAll({
    where: {
      advisor_id: advisorId,
    },
    include: [
      {
        model: db.Language,
        as: "language",
        where: {
          is_active: true,
          deleted_at: null,
        },
        required: false,
      },
    ],
    ...(args ? { ...args } : {}),
  });
};

const findByAdvisorIdAndLanguage = (advisorId: string, languageCode: string, args?: any) => {
  return AdvisorTranslations.findOne({
    where: {
      advisor_id: advisorId,
    },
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

export {
  findOneAdvisorTranslation,
  findAllAdvisorTranslations,
  createAdvisorTranslation,
  updateAdvisorTranslation,
  deleteAdvisorTranslation,
  bulkCreateAdvisorTranslations,
  findByAdvisorId,
  findByAdvisorIdAndLanguage,
};
