import { db } from "@/models";

const { Order } = db;

const findOneOrder = (args: any) => {
  return Order.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllOrders = (args: any) => {
  return Order.findAll({
    ...(args ? { ...args } : {}),
  });
};

const findOrderById = (id: string, args?: any) => {
  return Order.findOne({
    where: { id },
    ...(args ? { ...args } : {}),
  });
};

const findOrderByIdempotencyKey = (key: string, args?: any) => {
  return Order.findOne({
    where: { idempotency_key: key },
    ...(args ? { ...args } : {}),
  });
};

const createOrderRecord = (args: any, otherArgs?: any) => {
  return Order.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateOrders = (rows: any[], otherArgs?: any) => {
  return Order.bulkCreate(rows, { ...(otherArgs ? { ...otherArgs } : {}) });
};

const updateOrder = (data: any, args: any) => {
  return Order.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const orderFindAndCountAll = (data: any) => {
  return Order.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneOrder,
  findAllOrders,
  findOrderById,
  findOrderByIdempotencyKey,
  createOrderRecord,
  bulkCreateOrders,
  updateOrder,
  orderFindAndCountAll,
};
