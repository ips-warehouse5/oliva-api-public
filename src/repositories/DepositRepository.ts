import { db } from "../models";

const { Deposit } = db;

const findOneDeposit = (args: any) => {
  return Deposit.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllDeposits = (args: any) => {
  return Deposit.findAll({
    ...(args ? { ...args } : {}),
  });
};

const findAllDepositsForProcess = (closingProcessId: string) => {
  return Deposit.findAll({
    where: { closing_process_id: closingProcessId },
  });
};

const createDeposit = (args: any, otherArgs?: any) => {
  return Deposit.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateDeposits = (rows: any[], otherArgs?: any) => {
  return Deposit.bulkCreate(rows, { ...(otherArgs ? { ...otherArgs } : {}) });
};

const updateDeposit = (data: any, args: any) => {
  return Deposit.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const depositFindAndCountAll = (data: any) => {
  return Deposit.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneDeposit,
  findAllDeposits,
  findAllDepositsForProcess,
  createDeposit,
  bulkCreateDeposits,
  updateDeposit,
  depositFindAndCountAll,
};
