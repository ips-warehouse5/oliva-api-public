import { db } from "@/models";
import {
  Transaction,
  FindOptions,
  CreateOptions,
  BulkCreateOptions,
} from "sequelize";

const { OffPlanTimeline } = db;

export type OffPlanTimelineRecord = {
  id: string;
  listing_id: string;
  announce_date?: string | Date | null;
  sales_date?: string | Date | null;
  delivery_date?: string | Date | null;
  created_at?: string | Date | null;
  updated_at?: string | Date | null;
  deleted_at?: string | Date | null;
};

/**
 * Find one OffPlanTimeline row.
 * Returns Sequelize instance or null to match your repo style.
 */
export const findOneOffPlanTimeline = async (opts: FindOptions = {}) => {
  return OffPlanTimeline.findOne(opts);
};

/**
 * Find many OffPlanTimeline rows.
 */
export const findAllOffPlanTimeline = async (opts: FindOptions = {}) => {
  return OffPlanTimeline.findAll(opts);
};

/**
 * Find timeline by listing id.
 */
export const findTimelineByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanTimeline.findOne({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

/**
 * Create single OffPlanTimeline record.
 */
export const createOffPlanTimeline = async (
  payload: Partial<OffPlanTimelineRecord>,
  opts: CreateOptions & { transaction?: Transaction } = {}
) => {
  return OffPlanTimeline.create(payload, opts);
};

/**
 * Bulk create OffPlanTimeline records.
 */
export const bulkCreateOffPlanTimeline = async (
  payloads: Partial<OffPlanTimelineRecord>[],
  opts: BulkCreateOptions & { transaction?: Transaction } = {}
) => {
  return OffPlanTimeline.bulkCreate(payloads, opts);
};

/**
 * Upsert by listing_id using conservative find-then-update/create approach.
 */
export const upsertTimelineByListingId = async (
  payload: Partial<OffPlanTimelineRecord>,
  opts: { transaction?: Transaction } = {}
) => {
  const existing = await OffPlanTimeline.findOne({
    where: { listing_id: payload.listing_id },
    transaction: opts.transaction,
  });

  if (existing) {
    await existing.update(payload, { transaction: opts.transaction });
    return existing;
  }

  const created = await OffPlanTimeline.create(payload, {
    transaction: opts.transaction,
  });
  return created;
};
