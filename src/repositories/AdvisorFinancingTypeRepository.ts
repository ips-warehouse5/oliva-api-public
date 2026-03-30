import { db } from "../models";

const { AdvisorFinancingType } = db;

const findOneAdvisorFinancingType = (args: any) => {
  return AdvisorFinancingType.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllAdvisorFinancingTypes = (args: any) => {
  return AdvisorFinancingType.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createAdvisorFinancingType = (args: any, otherArgs?: any) => {
  return AdvisorFinancingType.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateAdvisorFinancingType = (data: any, args: any) => {
  return AdvisorFinancingType.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteAdvisorFinancingType = (args: any) => {
  return AdvisorFinancingType.destroy({
    ...(args ? { ...args } : {}),
  });
};

const advisorFinancingTypeFindAndCountAll = (data: any) => {
  return AdvisorFinancingType.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByAdvisorId = (advisorId: string, args?: any) => {
  return AdvisorFinancingType.findAll({
    where: {
      advisor_id: advisorId,
      deleted_at: null,
    },
    include: [
      {
        model: db.FinancingTypes,
        as: "financingType",
      },
    ],
    order: [["is_default", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByFinancingTypeId = (financingTypeId: string, args?: any) => {
  return AdvisorFinancingType.findAll({
    where: {
      financing_type_id: financingTypeId,
      deleted_at: null,
    },
    include: [
      {
        model: db.Advisors,
        as: "advisor",
      },
    ],
    order: [["is_default", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findDefaultByAdvisorId = (advisorId: string) => {
  return AdvisorFinancingType.findOne({
    where: {
      advisor_id: advisorId,
      is_default: true,
      deleted_at: null,
    },
    include: [
      {
        model: db.FinancingTypes,
        as: "financingType",
      },
    ],
  });
};

const findByAdvisorAndFinancingType = (advisorId: string, financingTypeId: string) => {
  return AdvisorFinancingType.findOne({
    where: {
      advisor_id: advisorId,
      financing_type_id: financingTypeId,
      deleted_at: null,
    },
    include: [
      {
        model: db.Advisors,
        as: "advisor",
      },
      {
        model: db.FinancingTypes,
        as: "financingType",
      },
    ],
  });
};

const setDefaultFinancingType = async (advisorId: string, financingTypeId: string) => {
  // First, unset all defaults for this advisor
  await AdvisorFinancingType.update(
    { is_default: false },
    {
      where: {
        advisor_id: advisorId,
      },
    }
  );

  // Then set the new default
  return AdvisorFinancingType.update(
    { is_default: true },
    {
      where: {
        advisor_id: advisorId,
        financing_type_id: financingTypeId,
      },
    }
  );
};

const bulkCreateAdvisorFinancingTypes = (data: any[], otherArgs?: any) => {
  return AdvisorFinancingType.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const deleteByAdvisorId = (advisorId: string) => {
  return AdvisorFinancingType.destroy({
    where: {
      advisor_id: advisorId,
    },
  });
};

const deleteByFinancingTypeId = (financingTypeId: string) => {
  return AdvisorFinancingType.destroy({
    where: {
      financing_type_id: financingTypeId,
    },
  });
};

const countByAdvisorId = (advisorId: string) => {
  return AdvisorFinancingType.count({
    where: {
      advisor_id: advisorId,
      deleted_at: null,
    },
  });
};

export {
  findOneAdvisorFinancingType,
  findAllAdvisorFinancingTypes,
  createAdvisorFinancingType,
  updateAdvisorFinancingType,
  deleteAdvisorFinancingType,
  advisorFinancingTypeFindAndCountAll,
  findByAdvisorId,
  findByFinancingTypeId,
  findDefaultByAdvisorId,
  findByAdvisorAndFinancingType,
  setDefaultFinancingType,
  bulkCreateAdvisorFinancingTypes,
  deleteByAdvisorId,
  deleteByFinancingTypeId,
  countByAdvisorId,
};
