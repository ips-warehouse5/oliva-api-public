import { db } from "../models";

const { MFAEntry } = db;

/**
 * Find one MFA record
 */
const findOneMFA = (args: any) => {
  return MFAEntry.findOne({
    ...(args ? { ...args } : {}),
  });
};

/**
 * Find all MFA records
 */
const findAllMFA = (args: any) => {
  return MFAEntry.findAll({
    ...(args ? { ...args } : {}),
  });
};

/**
 * Create a new MFA record
 */
const createMFA = (args: any, otherArgs?: any) => {
  return MFAEntry.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

/**
 * Update MFA records
 */
const updateMFA = (data: any, args: any) => {
  return MFAEntry.update(data, {
    ...(args ? { ...args } : {}),
  });
};

/**
 * Find and count all MFA records
 */
const findAndCountAllMFA = (args: any) => {
  return MFAEntry.findAndCountAll({
    ...(args ? { ...args } : {}),
  });
};

export { findOneMFA, findAllMFA, createMFA, updateMFA, findAndCountAllMFA };
