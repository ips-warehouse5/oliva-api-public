import { Transaction } from "sequelize";
import {
  findOneClosingDocument,
  findDocumentsByProcessAndType,
  findAllClosingDocuments,
  createClosingDocument as repoCreate,
  updateClosingDocument as repoUpdate,
} from "@/repositories/ClosingDocumentRepository";

export const getClosingDocument = async (transaction?: Transaction) => {
  return findAllClosingDocuments({
    where: {},
    order: [["created_at", "ASC"]],
    transaction,
  });
};

export const getClosingDocumentById = async (
  id: string,
  transaction?: Transaction
) => {
  return findOneClosingDocument({ where: { id }, transaction });
};

export const listDocumentsByProcess = async (
  closingProcessId: string,
  transaction?: Transaction
) => {
  return findAllClosingDocuments({
    where: { closing_process_id: closingProcessId },
    order: [["created_at", "ASC"]],
    transaction,
  });
};

export const createDocument = async (
  payload: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now, updated_at: now };
  return repoCreate(toCreate, { transaction });
};

export const patchDocument = async (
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
  return findOneClosingDocument({ where: { id }, transaction });
};

export const ensureMOUForProcess = async (
  closingProcessId: string,
  uploaderId: string | null,
  transaction?: Transaction
) => {
  const existing = await findDocumentsByProcessAndType(closingProcessId, "MOU");
  if (existing?.length) return existing[0];
  const now = new Date();
  const created = await repoCreate(
    {
      id: undefined,
      closing_process_id: closingProcessId,
      type: "MOU",
      uploaded_by: uploaderId,
      url: `https://example.test/seeded/mou/${closingProcessId}.pdf`,
      name: `MOU ${closingProcessId}`,
      status: "UPLOADED",
      provider_meta: { seeded: true },
      created_at: now,
      updated_at: now,
    },
    { transaction }
  );
  return created;
};
