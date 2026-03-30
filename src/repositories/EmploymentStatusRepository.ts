import { db } from "../models";

const { EmploymentStatus } = db;

const findOneEmploymentStatus = (args: any) => {
  return EmploymentStatus.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllEmploymentStatus = (args: any) => {
  return EmploymentStatus.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createEmploymentStatus = (args: any, otherArgs?: any) => {
  return EmploymentStatus.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateEmploymentStatus = (data: any, args: any) => {
  return EmploymentStatus.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const employmentStatusFindAndCountAll = (data: any) => {
  return EmploymentStatus.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findActiveEmploymentStatuses = () => {
  return EmploymentStatus.findAll({
    where: {
      is_active: true,
      deleted_at: null,
    },
    order: [
      ['sort_order', 'ASC'],
      ['label', 'ASC'],
    ],
  });
};

const findEmploymentStatusByCode = (code: string) => {
  return EmploymentStatus.findOne({
    where: {
      code: code,
      is_active: true,
      deleted_at: null,
    },
  });
};

const findEmploymentStatusById = (id: string) => {
  return EmploymentStatus.findOne({
    where: {
      id: id,
      deleted_at: null,
    },
  });
};

const bulkCreateEmploymentStatuses = (data: any[], otherArgs?: any) => {
  return EmploymentStatus.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const countActiveEmploymentStatuses = () => {
  return EmploymentStatus.count({
    where: {
      is_active: true,
      deleted_at: null,
    },
  });
};

const softDeleteEmploymentStatus = (id: string) => {
  return EmploymentStatus.update(
    { deleted_at: new Date() },
    {
      where: { id: id },
    }
  );
};

export {
  findOneEmploymentStatus,
  findAllEmploymentStatus,
  createEmploymentStatus,
  updateEmploymentStatus,
  employmentStatusFindAndCountAll,
  findActiveEmploymentStatuses,
  findEmploymentStatusByCode,
  findEmploymentStatusById,
  bulkCreateEmploymentStatuses,
  countActiveEmploymentStatuses,
  softDeleteEmploymentStatus,
};