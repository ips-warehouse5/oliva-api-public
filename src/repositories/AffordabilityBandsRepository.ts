import { db } from "../models";

const { AffordabilityBand } = db;

const findOneAffordabilityBand = (args: any) => {
  return AffordabilityBand.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllAffordabilityBands = (args: any) => {
  return AffordabilityBand.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createAffordabilityBand = (args: any, otherArgs?: any) => {
  return AffordabilityBand.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateAffordabilityBand = (data: any, args: any) => {
  return AffordabilityBand.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteAffordabilityBand = (args: any) => {
  return AffordabilityBand.destroy({
    ...(args ? { ...args } : {}),
  });
};

const affordabilityBandsFindAndCountAll = (data: any) => {
  return AffordabilityBand.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findActiveAffordabilityBands = (args?: any) => {
  return AffordabilityBand.findAll({
    where: {
      // no deleted_at and active by default if you use those fields elsewhere
      deleted_at: null,
    },
    order: [["computed_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findAffordabilityBandsByUser = (userId: string, args?: any) => {
  return AffordabilityBand.findAll({
    where: {
      user_id: userId,
      deleted_at: null,
    },
    order: [["min_price", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findLatestBandForUser = (userId: string, args?: any) => {
  return AffordabilityBand.findOne({
    where: {
      user_id: userId,
      deleted_at: null,
    },
    order: [["computed_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const bulkCreateAffordabilityBands = (data: any[], otherArgs?: any) => {
  return AffordabilityBand.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const countAffordabilityBandsForUser = (userId: string) => {
  return AffordabilityBand.count({
    where: {
      user_id: userId,
      deleted_at: null,
    },
  });
};

export {
  findOneAffordabilityBand,
  findAllAffordabilityBands,
  createAffordabilityBand,
  updateAffordabilityBand,
  deleteAffordabilityBand,
  affordabilityBandsFindAndCountAll,
  findActiveAffordabilityBands,
  findAffordabilityBandsByUser,
  findLatestBandForUser,
  bulkCreateAffordabilityBands,
  countAffordabilityBandsForUser,
};
