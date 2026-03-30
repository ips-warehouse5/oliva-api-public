import { Transaction } from "sequelize";
import {
  findOneActionLog,
  findAllActionLogs,
  bulkCreateActionLogs,
  createActionLog as repoCreate,
} from "@/repositories/ActionLogRepository";

export const getActionLogById = async (
  id: string,
  transaction?: Transaction
) => {
  return findOneActionLog({ where: { id }, transaction });
};

export const listActionLogs = async (
  filters: any = {},
  transaction?: Transaction
) => {
  const { closing_process_id, actor_id, limit = 200, offset = 0 } = filters;
  const where: any = {};
  if (closing_process_id) where.closing_process_id = closing_process_id;
  if (actor_id) where.actor_id = actor_id;
  return findAllActionLogs({
    where,
    limit,
    offset,
    order: [["created_at", "ASC"]],
    transaction,
  });
};

export const createActionLog = async (
  payload: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now };
  return repoCreate(toCreate, { transaction });
};

export const bulkCreateLogs = async (
  rows: any[],
  transaction?: Transaction
) => {
  return bulkCreateActionLogs(
    rows.map((r) => ({ ...r, created_at: r.created_at || new Date() })),
    { transaction }
  );
};
