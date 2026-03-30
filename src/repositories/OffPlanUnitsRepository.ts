// src/repositories/OffPlanUnitsRepository.ts
import { db } from "@/models";
import {
  Transaction,
  FindOptions,
  CreateOptions,
  BulkCreateOptions,
} from "sequelize";

const { OffPlanUnits } = db;

export type OffPlanUnitsRecord = {
  id: string;
  listing_id: string;
  unit_code?: string | null;
  name?: string | null;
  unit_type?: string | null;
  subtype?: string | null;
  floor?: string | null;
  net_area_sqm?: number | null;
  gross_area_sqm?: number | null;
  price?: number | null;
  currency?: string | null;
  availability_status?: "available" | "reserved" | "sold" | "offmarket" | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  layout?: string | null;
  features?: string[] | null;
  images?: string[] | null;
  floorplan_url?: string | null;
  brochure_url?: string | null;
  created_at?: string | Date | null;
  updated_at?: string | Date | null;
  deleted_at?: string | Date | null;
};

/** Normalize JSON fields to null if undefined */
function normalize(p: Partial<OffPlanUnitsRecord>) {
  return {
    ...p,
    features: p.features ?? null,
    images: p.images ?? null,
  };
}

/** Find one unit by options (returns Sequelize instance or null) */
export const findOneOffPlanUnit = async (opts: FindOptions = {}) => {
  return OffPlanUnits.findOne(opts);
};

/** Find many units */
export const findAllOffPlanUnits = async (opts: FindOptions = {}) => {
  return OffPlanUnits.findAll(opts);
};

/** Find units by listing id */
export const findUnitsByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanUnits.findAll({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

/** Create single unit */
export const createOffPlanUnit = async (
  payload: Partial<OffPlanUnitsRecord>,
  opts: CreateOptions & { transaction?: Transaction } = {}
) => {
  const p = normalize(payload);
  return OffPlanUnits.create(p, opts);
};

/** Bulk create units */
export const bulkCreateOffPlanUnits = async (
  payloads: Partial<OffPlanUnitsRecord>[],
  opts: BulkCreateOptions & { transaction?: Transaction } = {}
) => {
  const normalized = payloads.map(normalize);
  return OffPlanUnits.bulkCreate(normalized, opts);
};

/** Upsert unit by (listing_id, unit_code) conservatively */
export const upsertUnitByListingAndCode = async (
  payload: Partial<OffPlanUnitsRecord>,
  opts: { transaction?: Transaction } = {}
) => {
  const where: any = { listing_id: payload.listing_id };
  if (payload.unit_code) where.unit_code = payload.unit_code;
  else if (payload.id) where.id = payload.id;

  const existing = await OffPlanUnits.findOne({
    where,
    transaction: opts.transaction,
  });
  if (existing) {
    await existing.update(normalize(payload), {
      transaction: opts.transaction,
    });
    return existing;
  }
  return OffPlanUnits.create(normalize(payload), {
    transaction: opts.transaction,
  });
};
