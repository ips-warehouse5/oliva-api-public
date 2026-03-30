import { db } from "../models";

const { DownPaymentRule } = db;

const findOneDownPaymentRule = (args: any) => {
  return DownPaymentRule.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllDownPaymentRule = (args: any) => {
  return DownPaymentRule.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createDownPaymentRule = (args: any, otherArgs?: any) => {
  return DownPaymentRule.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateDownPaymentRule = (data: any, args: any) => {
  return DownPaymentRule.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const DownPaymentRuleFindAndCountAll = (data: any) => {
  return DownPaymentRule.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneDownPaymentRule,
  findAllDownPaymentRule,
  createDownPaymentRule,
  updateDownPaymentRule,
  DownPaymentRuleFindAndCountAll,
};
