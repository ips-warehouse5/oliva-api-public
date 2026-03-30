import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.ListingMedia) {
    return (modelsModule as any).db.ListingMedia;
  }
  if ((modelsModule as any).ListingMedia) {
    return (modelsModule as any).ListingMedia;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.ListingMedia
  ) {
    return (modelsModule as any).sequelize.models.ListingMedia;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.ListingMedia) {
    return def.models.ListingMedia;
  }
  if (def && def.db && def.db.ListingMedia) {
    return def.db.ListingMedia;
  }
  throw new Error(
    "ListingMediaRepository: cannot resolve ListingMedia model from '@/models'"
  );
};

const Model = resolveModel();

const findAllListingMedia = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneListingMedia = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllListingMedia = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByListingId = (listingId: string, args?: any) =>
  Model.findAll({
    where: { listing_id: listingId },
    ...(args ? { ...args } : {}),
  });

const createListingMedia = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateListingMedia = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateListingMedia = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteListingMedia = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

const upsertListingMedia = async (data: any, opts?: any) => {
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
  findAllListingMedia,
  findOneListingMedia,
  findAndCountAllListingMedia,
  findByListingId,
  createListingMedia,
  bulkCreateListingMedia,
  updateListingMedia,
  deleteListingMedia,
  upsertListingMedia,
};
