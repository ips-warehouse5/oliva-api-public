import { Transaction } from "sequelize";
import {
  findOneClosing,
  findAllClosingProcesses,
  createClosingProcess as repoCreate,
  updateClosingProcess as repoUpdate,
} from "@/repositories/ClosingProcessRepository";

export const getClosingProcessById = async (
  id: string,
  transaction?: Transaction
) => {
  return findOneClosing({ where: { id }, transaction });
};

export const listClosingProcesses = async (
  filters: any = {},
  transaction?: Transaction
) => {
  const { listing_id, buyer_id, flow_type, limit = 50, offset = 0 } = filters;
  const where: any = {};
  if (listing_id) where.listing_id = listing_id;
  if (buyer_id) where.buyer_id = buyer_id;
  if (flow_type) where.flow_type = flow_type;
  return findAllClosingProcesses({
    where,
    limit,
    offset,
    order: [["created_at", "DESC"]],
    transaction,
  });
};

export const createClosingProcess = async (
  payload: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now, updated_at: now };
  return repoCreate(toCreate, { transaction });
};

export const patchClosingProcess = async (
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
  return findOneClosing({ where: { id }, transaction });
};
