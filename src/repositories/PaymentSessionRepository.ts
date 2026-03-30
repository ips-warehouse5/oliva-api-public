import { db } from "../models";

const { PaymentSession } = db;

const findOnePaymentSession = (args: any) => {
  return PaymentSession.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findPaymentSessionsByDeposit = (depositId: string) => {
  return PaymentSession.findAll({
    where: { deposit_id: depositId },
  });
};

const findAllPaymentSessions = (args: any) => {
  return PaymentSession.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createPaymentSession = (args: any, otherArgs?: any) => {
  return PaymentSession.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreatePaymentSessions = (rows: any[], otherArgs?: any) => {
  return PaymentSession.bulkCreate(rows, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updatePaymentSession = (data: any, args: any) => {
  return PaymentSession.update(data, {
    ...(args ? { ...args } : {}),
  });
};

export {
  findOnePaymentSession,
  findPaymentSessionsByDeposit,
  findAllPaymentSessions,
  createPaymentSession,
  bulkCreatePaymentSessions,
  updatePaymentSession,
};
