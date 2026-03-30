import { db } from "../models";

const { PhoneRecoveryToken } = db;

const findOnePhoneRecoveryToken = (args: any) => {
  return PhoneRecoveryToken.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllPhoneRecoveryTokens = (args: any) => {
  return PhoneRecoveryToken.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createPhoneRecoveryToken = (args: any, otherArgs?: any) => {
  return PhoneRecoveryToken.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updatePhoneRecoveryToken = (data: any, args: any) => {
  return PhoneRecoveryToken.update(data, {
    ...(args ? { ...args } : {}),
  });
};

export {
  findOnePhoneRecoveryToken,
  findAllPhoneRecoveryTokens,
  createPhoneRecoveryToken,
  updatePhoneRecoveryToken,
};
