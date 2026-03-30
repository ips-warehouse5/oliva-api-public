import { db } from "../models";

const { Lenders } = db;

const findOneLender = (args: any) => {
  return Lenders.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLenders = (args: any) => {
  return Lenders.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLender = (args: any, otherArgs?: any) => {
  return Lenders.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLender = (data: any, args: any) => {
  return Lenders.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteLender = (args: any) => {
  return Lenders.destroy({
    ...(args ? { ...args } : {}),
  });
};

const lendersFindAndCountAll = (data: any) => {
  return Lenders.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findLenderWithTranslations = (lenderId: string, languageCode?: string) => {
  const includeOptions: any = [
    {
      model: db.LendersLang,
      as: 'translations',
      include: [
        {
          model: db.Language,
          as: 'language',
        }
      ]
    }
  ];

  if (languageCode) {
    includeOptions[0].include[0].where = { code: languageCode, is_active: true, deleted_at: null };
  }

  return Lenders.findOne({
    where: { id: lenderId, deleted_at: null },
    include: includeOptions,
  });
};

const findAllLendersWithTranslations = (languageCode?: string) => {
  const includeOptions: any = [
    {
      model: db.LendersLang,
      as: 'translations',
      include: [
        {
          model: db.Language,
          as: 'language',
        }
      ]
    }
  ];

  if (languageCode) {
    includeOptions[0].include[0].where = { code: languageCode, is_active: true, deleted_at: null };
  }

  return Lenders.findAll({
    where: { deleted_at: null },
    include: includeOptions,
    order: [['name', 'ASC']],
  });
};

export {
  findOneLender,
  findAllLenders,
  createLender,
  updateLender,
  deleteLender,
  lendersFindAndCountAll,
  findLenderWithTranslations,
  findAllLendersWithTranslations,
};