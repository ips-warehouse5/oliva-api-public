import { db } from "../models";

const { LendersLang } = db;

const findOneLenderLang = (args: any) => {
  return LendersLang.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLendersLang = (args: any) => {
  return LendersLang.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLenderLang = (args: any, otherArgs?: any) => {
  return LendersLang.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLenderLang = (data: any, args: any) => {
  return LendersLang.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteLenderLang = (args: any) => {
  return LendersLang.destroy({
    ...(args ? { ...args } : {}),
  });
};

const lendersLangFindAndCountAll = (data: any) => {
  return LendersLang.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findLenderTranslationByLenderAndLang = (lenderId: string, langId: string) => {
  return LendersLang.findOne({
    where: {
      lender_id: lenderId,
      lang_id: langId,
    },
    include: [
      {
        model: db.Lenders,
        as: 'lender',
      },
      {
        model: db.Language,
        as: 'language',
      }
    ],
  });
};

const findAllTranslationsByLender = (lenderId: string) => {
  return LendersLang.findAll({
    where: {
      lender_id: lenderId,
    },
    include: [
      {
        model: db.Language,
        as: 'language',
      }
    ],
    order: [
      [{ model: db.Language, as: 'language' }, 'name', 'ASC'],
    ],
  });
};

const findAllTranslationsByLanguage = (langId: string) => {
  return LendersLang.findAll({
    where: {
      lang_id: langId,
    },
    include: [
      {
        model: db.Lenders,
        as: 'lender',
      }
    ],
    order: [['name', 'ASC']],
  });
};

const bulkCreateLenderLang = (translations: any[], otherArgs?: any) => {
  return LendersLang.bulkCreate(
    translations,
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

export {
  findOneLenderLang,
  findAllLendersLang,
  createLenderLang,
  updateLenderLang,
  deleteLenderLang,
  lendersLangFindAndCountAll,
  findLenderTranslationByLenderAndLang,
  findAllTranslationsByLender,
  findAllTranslationsByLanguage,
  bulkCreateLenderLang,
};