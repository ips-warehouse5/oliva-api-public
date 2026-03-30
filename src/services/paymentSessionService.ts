import { Transaction } from "sequelize";
import {
  findOnePaymentSession,
  findPaymentSessionsByDeposit,
  createPaymentSession as repoCreate,
  bulkCreatePaymentSessions,
  updatePaymentSession as repoUpdate,
} from "@/repositories/PaymentSessionRepository";

export const getPaymentSessionById = async (
  id: string,
  transaction?: Transaction
) => {
  return findOnePaymentSession({ where: { id }, transaction });
};

export const listPaymentSessionsByDeposit = async (
  depositId: string,
  transaction?: Transaction
) => {
  return findPaymentSessionsByDeposit(depositId);
};

export const createPaymentSession = async (
  payload: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now, updated_at: now };
  return repoCreate(toCreate, { transaction });
};

export const bulkCreateSessions = async (
  rows: any[],
  transaction?: Transaction
) => {
  return bulkCreatePaymentSessions(
    rows.map((r) => ({
      ...r,
      created_at: r.created_at || new Date(),
      updated_at: r.updated_at || new Date(),
    })),
    { transaction }
  );
};

export const patchPaymentSession = async (
  id: string,
  patch: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const [count] = await repoUpdate(
    { ...patch, updated_at: now },
    { where: { id }, transaction }
  );
  if (count === 0) return null;
  return findOnePaymentSession({ where: { id }, transaction });
};
