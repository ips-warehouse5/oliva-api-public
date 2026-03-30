import { Transaction } from "sequelize";
import {
  findOneAdminNote,
  findAllAdminNotes,
  createAdminNote as repoCreate,
  bulkCreateAdminNotes,
  updateAdminNote as repoUpdate,
} from "@/repositories/AdminNoteRepository";

export const getAdminNoteById = async (
  id: string,
  transaction?: Transaction
) => {
  return findOneAdminNote({ where: { id }, transaction });
};

export const listAdminNotes = async (
  filters: any = {},
  transaction?: Transaction
) => {
  const { closing_process_id, author_id, limit = 200, offset = 0 } = filters;
  const where: any = {};
  if (closing_process_id) where.closing_process_id = closing_process_id;
  if (author_id) where.author_id = author_id;
  return findAllAdminNotes({
    where,
    limit,
    offset,
    order: [["created_at", "ASC"]],
    transaction,
  });
};

export const createAdminNote = async (
  payload: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now };
  return repoCreate(toCreate, { transaction });
};

export const bulkCreateNotes = async (
  rows: any[],
  transaction?: Transaction
) => {
  return bulkCreateAdminNotes(
    rows.map((r) => ({ ...r, created_at: r.created_at || new Date() })),
    { transaction }
  );
};

export const patchAdminNote = async (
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
  return findOneAdminNote({ where: { id }, transaction });
};
