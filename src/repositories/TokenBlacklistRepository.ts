import { db } from "../models";

const { TokenBlacklist } = db;

const findOneTokenBlacklist = (args: any) => {
  return TokenBlacklist.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllTokenBlacklist = (args: any) => {
  return TokenBlacklist.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createTokenBlacklist = (args: any, otherArgs?: any) => {
  return TokenBlacklist.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateTokenBlacklist = (data: any, args: any) => {
  return TokenBlacklist.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const tokenBlacklistFindAndCountAll = (data: any) => {
  return TokenBlacklist.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneTokenBlacklist,
  findAllTokenBlacklist,
  createTokenBlacklist,
  updateTokenBlacklist,
  tokenBlacklistFindAndCountAll,
};
