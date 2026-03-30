import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.ListingAddress) {
    return (modelsModule as any).db.ListingAddress;
  }
  if ((modelsModule as any).ListingAddress) {
    return (modelsModule as any).ListingAddress;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.ListingAddress
  ) {
    return (modelsModule as any).sequelize.models.ListingAddress;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.ListingAddress) {
    return def.models.ListingAddress;
  }
  if (def && def.db && def.db.ListingAddress) {
    return def.db.ListingAddress;
  }
  throw new Error(
    "ListingAddressesRepository: cannot resolve ListingAddress model from '@/models'"
  );
};

const Model = resolveModel();

/**
 * Repository surface used by seeders and services
 * All methods accept optional Sequelize-style args where appropriate.
 */

const findAllListingAddresses = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneListingAddress = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllListingAddresses = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const createListingAddress = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateListingAddresses = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateListingAddress = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteListingAddress = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

const upsertListingAddress = async (data: any, opts?: any) => {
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
  findAllListingAddresses,
  findOneListingAddress,
  findAndCountAllListingAddresses,
  createListingAddress,
  bulkCreateListingAddresses,
  updateListingAddress,
  deleteListingAddress,
  upsertListingAddress
};
