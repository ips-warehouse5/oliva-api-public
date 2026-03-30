import { db } from "../models";

const { ResidenceStatus } = db;

const findOneResidenceStatus = (args: any) => {
  return ResidenceStatus.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllResidenceStatus = (args: any) => {
  return ResidenceStatus.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createResidenceStatus = (args: any, otherArgs?: any) => {
  return ResidenceStatus.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateResidenceStatus = (data: any, args: any) => {
  return ResidenceStatus.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const ResidenceStatusFindAndCountAll = (data: any) => {
  return ResidenceStatus.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneResidenceStatus,
  findAllResidenceStatus,
  createResidenceStatus,
  updateResidenceStatus,
  ResidenceStatusFindAndCountAll,
};
