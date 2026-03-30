import { db } from "@/models";

const { ProductComparisonItem } = db;

const findOneProductComparisonItem = (args: any) => {
  return ProductComparisonItem.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllProductComparisonItems = (args: any) => {
  return ProductComparisonItem.findAll({
    ...(args ? { ...args } : {}),
  });
};

const productComparisonItemsFindAndCountAll = (args: any) => {
  return ProductComparisonItem.findAndCountAll({
    ...(args ? { ...args } : {}),
  });
};

const createProductComparisonItem = (args: any, otherArgs?: any) => {
  return ProductComparisonItem.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateProductComparisonItems = (data: any[], otherArgs?: any) => {
  return ProductComparisonItem.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateProductComparisonItem = (data: any, args: any) => {
  return ProductComparisonItem.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteProductComparisonItem = (args: any) => {
  return ProductComparisonItem.destroy({
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneProductComparisonItem,
  findAllProductComparisonItems,
  productComparisonItemsFindAndCountAll,
  createProductComparisonItem,
  bulkCreateProductComparisonItems,
  updateProductComparisonItem,
  deleteProductComparisonItem,
};
