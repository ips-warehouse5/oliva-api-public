// src/repositories/OffPlanProjectDetailsRepository.ts
import { db } from "@/models";
import {
  Transaction,
  FindOptions,
  CreateOptions,
  BulkCreateOptions,
} from "sequelize";

const { OffPlanProjectDetails } = db;

export type OffPlanProjectDetailsRecord = {
  id: string;
  listing_id: string;
  developer_name?: string | null;
  developer_logo?: string | null;
  project_name?: string | null;
  description?: string | null;
  value_proposition?: string[] | null;
  geo_point?: any | null;
  created_at?: string | Date | null;
  updated_at?: string | Date | null;
  deleted_at?: string | Date | null;
};

/**
 * Normalize JSON fields so bulkCreate/create don't send undefined for JSONB columns.
 */
function normalize(payload: Partial<OffPlanProjectDetailsRecord>) {
  return {
    ...payload,
    value_proposition: payload.value_proposition ?? null,
    geo_point: payload.geo_point ?? null,
  };
}

/**
 * Find one OffPlanProjectDetails row matching options.
 * Returns the Sequelize instance (not plain) to match your sample repo style, or null.
 */
export const findOneOffPlanProjectDetails = async (opts: FindOptions = {}) => {
  return OffPlanProjectDetails.findOne(opts);
};

/**
 * Find many OffPlanProjectDetails rows.
 * Returns array of Sequelize instances.
 */
export const findAllOffPlanProjectDetails = async (opts: FindOptions = {}) => {
  return OffPlanProjectDetails.findAll(opts);
};

/**
 * Find by listing id (returns Sequelize instance or null).
 */
export const findByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanProjectDetails.findOne({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

/**
 * Create a single OffPlanProjectDetails record.
 * Returns created instance.
 */
export const createOffPlanProjectDetails = async (
  payload: Partial<OffPlanProjectDetailsRecord>,
  opts: CreateOptions & { transaction?: Transaction } = {}
) => {
  const p = normalize(payload);
  return OffPlanProjectDetails.create(p, opts);
};

/**
 * Bulk create OffPlanProjectDetails records.
 * - returns created instances when DB/Sequelize returns them (Postgres with returning: true).
 * - options may include transaction, returning, updateOnDuplicate, ignoreDuplicates etc.
 */
export const bulkCreateOffPlanProjectDetails = async (
  payloads: Partial<OffPlanProjectDetailsRecord>[],
  opts: BulkCreateOptions & { transaction?: Transaction } = {}
) => {
  const normalized = payloads.map(normalize);
  return OffPlanProjectDetails.bulkCreate(normalized, opts);
};

/**
 * Upsert by listing_id (conservative approach using find -> update/create).
 * Returns the upserted instance.
 */
export const upsertProjectDetailsByListingId = async (
  payload: Partial<OffPlanProjectDetailsRecord>,
  opts: { transaction?: Transaction } = {}
) => {
  const p = normalize(payload);
  const existing = await OffPlanProjectDetails.findOne({
    where: { listing_id: p.listing_id },
    transaction: opts.transaction,
  });

  if (existing) {
    await existing.update(p, { transaction: opts.transaction });
    return existing;
  }

  const created = await OffPlanProjectDetails.create(p, {
    transaction: opts.transaction,
  });
  return created;
};
