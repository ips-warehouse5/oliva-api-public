import { db } from "../models";

const { ClosingProcess } = db;

const findOneClosing = (args: any) => {
  return ClosingProcess.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findClosingByOffer = (offerId: string) => {
  return ClosingProcess.findOne({
    where: { offer_id: offerId },
  });
};

const findAllClosingProcesses = (args: any) => {
  return ClosingProcess.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createClosingProcess = (args: any, otherArgs?: any) => {
  return ClosingProcess.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateClosingProcesses = (rows: any[], otherArgs?: any) => {
  return ClosingProcess.bulkCreate(rows, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateClosingProcess = (data: any, args: any) => {
  return ClosingProcess.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const closingFindAndCountAll = (data: any) => {
  return ClosingProcess.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneClosing,
  findClosingByOffer,
  findAllClosingProcesses,
  createClosingProcess,
  bulkCreateClosingProcesses,
  updateClosingProcess,
  closingFindAndCountAll,
};
