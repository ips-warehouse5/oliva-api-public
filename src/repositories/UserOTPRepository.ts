import { db } from "../models";

const { UserOTP } = db;

const findOneUserOTP = (args: any) => {
  return UserOTP.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllUserOTP = (args: any) => {
  return UserOTP.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createUserOTP = (args: any, otherArgs?: any) => {
  return UserOTP.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateUserOTP = (data: any, args: any) => {
  return UserOTP.update(data, {
    ...(args ? { ...args } : {}),
  });
};

export { findOneUserOTP, findAllUserOTP, createUserOTP, updateUserOTP };
