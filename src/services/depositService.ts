import { Transaction } from "sequelize";
import {
  findOneDeposit,
  findAllDeposits,
  findAllDepositsForProcess,
  createDeposit as repoCreate,
  updateDeposit as repoUpdate,
} from "@/repositories/DepositRepository";

export const getDepositById = async (id: string, transaction?: Transaction) => {
  return findOneDeposit({ where: { id }, transaction });
};

export const listDeposits = async (
  filters: any = {},
  transaction?: Transaction
) => {
  const { closing_process_id, status, limit = 50, offset = 0 } = filters;
  const where: any = {};
  if (closing_process_id) where.closing_process_id = closing_process_id;
  if (status) where.status = status;
  return findAllDeposits({
    where,
    limit,
    offset,
    order: [["created_at", "ASC"]],
    transaction,
  });
};

export const listDepositsForProcess = async (
  closingProcessId: string,
  transaction?: Transaction
) => {
  return findAllDepositsForProcess(closingProcessId);
};

export const createDeposit = async (
  payload: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now, updated_at: now };
  return repoCreate(toCreate, { transaction });
};

export const patchDeposit = async (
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
  return findOneDeposit({ where: { id }, transaction });
};
