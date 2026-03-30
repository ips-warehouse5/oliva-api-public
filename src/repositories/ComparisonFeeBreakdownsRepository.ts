import { db } from "@/models";

const { ComparisonFeeBreakdown } = db;

const findOneComparisonFeeBreakdown = (args: any) => {
  return ComparisonFeeBreakdown.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllComparisonFeeBreakdowns = (args: any) => {
  return ComparisonFeeBreakdown.findAll({
    ...(args ? { ...args } : {}),
  });
};

const comparisonFeeBreakdownsFindAndCountAll = (args: any) => {
  return ComparisonFeeBreakdown.findAndCountAll({
    ...(args ? { ...args } : {}),
  });
};

const createComparisonFeeBreakdown = (args: any, otherArgs?: any) => {
  return ComparisonFeeBreakdown.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateComparisonFeeBreakdowns = (data: any[], otherArgs?: any) => {
  return ComparisonFeeBreakdown.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateComparisonFeeBreakdown = (data: any, args: any) => {
  return ComparisonFeeBreakdown.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteComparisonFeeBreakdown = (args: any) => {
  return ComparisonFeeBreakdown.destroy({
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneComparisonFeeBreakdown,
  findAllComparisonFeeBreakdowns,
  comparisonFeeBreakdownsFindAndCountAll,
  createComparisonFeeBreakdown,
  bulkCreateComparisonFeeBreakdowns,
  updateComparisonFeeBreakdown,
  deleteComparisonFeeBreakdown,
};
