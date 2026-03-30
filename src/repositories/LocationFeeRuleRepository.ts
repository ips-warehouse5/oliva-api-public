import { db } from "../models";

const { LocationFeeRule } = db;

const findOneLocationFeeRule = (args: any) => {
  return LocationFeeRule.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLocationFeeRule = (args: any) => {
  return LocationFeeRule.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLocationFeeRule = (args: any, otherArgs?: any) => {
  return LocationFeeRule.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLocationFeeRule = (data: any, args: any) => {
  return LocationFeeRule.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const LocationFeeRuleFindAndCountAll = (data: any) => {
  return LocationFeeRule.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneLocationFeeRule,
  findAllLocationFeeRule,
  createLocationFeeRule,
  updateLocationFeeRule,
  LocationFeeRuleFindAndCountAll,
};
