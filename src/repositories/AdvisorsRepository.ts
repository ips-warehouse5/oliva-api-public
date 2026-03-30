import { db } from "../models";

const { Advisors } = db;

const findOneAdvisor = (args: any) => {
  return Advisors.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllAdvisors = (args: any) => {
  return Advisors.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createAdvisor = (args: any, otherArgs?: any) => {
  return Advisors.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateAdvisor = (data: any, args: any) => {
  return Advisors.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteAdvisor = (args: any) => {
  return Advisors.destroy({
    ...(args ? { ...args } : {}),
  });
};

const advisorsFindAndCountAll = (data: any) => {
  return Advisors.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findActiveAdvisors = (args?: any) => {
  return Advisors.findAll({
    where: {
      is_active: true,
      deleted_at: null,
    },
    order: [['full_name', 'ASC']],
    ...(args ? { ...args } : {}),
  });
};

const findInactiveAdvisors = (args?: any) => {
  return Advisors.findAll({
    where: {
      is_active: false,
      deleted_at: null,
    },
    order: [['full_name', 'ASC']],
    ...(args ? { ...args } : {}),
  });
};

const findByFullName = (fullName: string) => {
  return Advisors.findOne({
    where: {
      full_name: fullName,
      deleted_at: null,
    },
  });
};

const activateAdvisor = (advisorId: string) => {
  return Advisors.update(
    { is_active: true },
    {
      where: {
        id: advisorId,
      },
    }
  );
};

const deactivateAdvisor = (advisorId: string) => {
  return Advisors.update(
    { is_active: false },
    {
      where: {
        id: advisorId,
      },
    }
  );
};

const bulkCreateAdvisors = (data: any[], otherArgs?: any) => {
  return Advisors.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const countActiveAdvisors = () => {
  return Advisors.count({
    where: {
      is_active: true,
      deleted_at: null,
    },
  });
};

export {
  findOneAdvisor,
  findAllAdvisors,
  createAdvisor,
  updateAdvisor,
  deleteAdvisor,
  advisorsFindAndCountAll,
  findActiveAdvisors,
  findInactiveAdvisors,
  findByFullName,
  activateAdvisor,
  deactivateAdvisor,
  bulkCreateAdvisors,
  countActiveAdvisors,
};
