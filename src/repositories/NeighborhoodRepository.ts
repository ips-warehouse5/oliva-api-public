import { db } from "@/models";
import { Transaction } from "sequelize";

const { NeighborhoodInsights } = db;

export const findMarketById = async (
  id: string,
  opts: { transaction?: Transaction } = {}
) => {
  return NeighborhoodInsights.findByPk(id, {
    attributes: ["avg_price_sqm", "avg_rent", "avg_vacancy_days"],
    transaction: opts.transaction,
  });
};

export const findCompsById = async (
  id: string,
  opts: { transaction?: Transaction } = {}
) => {
  return NeighborhoodInsights.findByPk(id, {
    attributes: ["comps_json"],
    transaction: opts.transaction,
  });
};

export const findDeepDiveById = async (
  id: string,
  opts: { transaction?: Transaction } = {}
) => {
  return NeighborhoodInsights.findByPk(id, {
    attributes: ["deep_dive_json"],
    transaction: opts.transaction,
  });
};

export const findAllNeighborhood = (args: any) => {
  return NeighborhoodInsights.findAll({
    ...(args ? { ...args } : {}),
  });
};

export const findOneNeighborhoodInsights = (args: any) => {
  return NeighborhoodInsights.findOne({
    ...(args ? { ...args } : {}),
  });
};

export const createNeighborhoodInsights = (
  data: any,
  opts?: { transaction?: Transaction }
) => {
  return NeighborhoodInsights.create(
    data,
    ...(opts ? [{ transaction: opts.transaction }] : [])
  );
};

export const bulkCreateNeighborhoodInsights = (
  rows: any[],
  opts?: { transaction?: Transaction }
) => {
  return NeighborhoodInsights.bulkCreate(
    rows,
    ...(opts ? [{ transaction: opts.transaction }] : [])
  );
};

export const upsertNeighborhoodByListingId = async (
  payload: Partial<{
    listing_id: string;
    name?: string;
    description?: string;
    highlights?: string[];
    geo_point?: { lat: number; lng: number };
  }>,
  opts: { transaction?: Transaction } = {}
) => {
  const normalized = {
    ...payload,
    highlights: payload.highlights ?? null,
    geo_point: payload.geo_point ?? null,
  };

  const existing = await NeighborhoodInsights.findOne({
    where: { listing_id: normalized.listing_id },
    transaction: opts.transaction,
  });

  if (existing) {
    await existing.update(normalized, { transaction: opts.transaction });
    return existing;
  }

  return NeighborhoodInsights.create(normalized, {
    transaction: opts.transaction,
  });
};
