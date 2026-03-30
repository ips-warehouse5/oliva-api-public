import { db } from "../models";

const { Language } = db;

const findOneLanguage = (args: any) => {
  return Language.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLanguage = (args: any) => {
  return Language.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLanguage = (args: any, otherArgs?: any) => {
  return Language.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLanguage = (data: any, args: any) => {
  return Language.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const languageFindAndCountAll = (data: any) => {
  return Language.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findDefaultLanguage = () => {
  return Language.findOne({
    where: {
      is_default: true,
      is_active: true,
      deleted_at: null
    },
  });
};

const findActiveLanguages = () => {
  return Language.findAll({
    where: {
      is_active: true,
    },
    order: [
      ['is_default', 'DESC'],
      ['name', 'ASC'],
    ],
  });
};

export {
  findOneLanguage,
  findAllLanguage,
  createLanguage,
  updateLanguage,
  languageFindAndCountAll,
  findDefaultLanguage,
  findActiveLanguages,
};