import "@/models";
import * as modelsModule from "@/models";

/**
 * Resolve ListingFees model from common "@/models" export shapes.
 */
const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.ListingFees) {
    return (modelsModule as any).db.ListingFees;
  }
  if ((modelsModule as any).ListingFees) {
    return (modelsModule as any).ListingFees;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.ListingFees
  ) {
    return (modelsModule as any).sequelize.models.ListingFees;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.ListingFees) {
    return def.models.ListingFees;
  }
  if (def && def.db && def.db.ListingFees) {
    return def.db.ListingFees;
  }
  throw new Error(
    "ListingFeesRepository: cannot resolve ListingFees model from '@/models'"
  );
};

const Model = resolveModel();

/**
 * Repository surface used by seeders and services.
 * All functions accept optional Sequelize-style args where appropriate.
 */

const findAllListingFees = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });

const findOneListingFees = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });

const findAndCountAllListingFees = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByListingId = (listingId: string, args?: any) =>
  Model.findOne({
    where: { listing_id: listingId },
    ...(args ? { ...args } : {}),
  });

const createListingFees = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );

const bulkCreateListingFees = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateListingFees = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });

const deleteListingFees = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

const upsertListingFees = async (data: any, opts?: any) => {
  const existing = await Model.findOne({
    where: { listing_id: data.listing_id },
    ...(opts ? { ...opts } : {}),
  });

  if (existing) {
    return Model.update(data, {
      where: { listing_id: data.listing_id },
      ...(opts ? { ...opts } : {}),
    });
  }

  return Model.create(data, { ...(opts ? { ...opts } : {}) });
};

export {
  findAllListingFees,
  findOneListingFees,
  findAndCountAllListingFees,
  findByListingId,
  createListingFees,
  bulkCreateListingFees,
  updateListingFees,
  deleteListingFees,
  upsertListingFees,
};
