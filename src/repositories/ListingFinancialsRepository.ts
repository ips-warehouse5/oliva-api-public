import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.ListingFinancials) {
    return (modelsModule as any).db.ListingFinancials;
  }
  if ((modelsModule as any).ListingFinancials) {
    return (modelsModule as any).ListingFinancials;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.ListingFinancials
  ) {
    return (modelsModule as any).sequelize.models.ListingFinancials;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.ListingFinancials) {
    return def.models.ListingFinancials;
  }
  if (def && def.db && def.db.ListingFinancials) {
    return def.db.ListingFinancials;
  }
  throw new Error(
    "ListingFinancialsRepository: cannot resolve ListingFinancials model from '@/models'"
  );
};

const Model = resolveModel();

const findAllListingFinancials = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneListingFinancials = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllListingFinancials = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByListingId = (listingId: string, args?: any) =>
  Model.findAll({
    where: { listing_id: listingId },
    ...(args ? { ...args } : {}),
  });

const createListingFinancials = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateListingFinancials = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateListingFinancials = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteListingFinancials = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

const upsertListingFinancials = async (data: any, opts?: any) => {
  const { listing_id, ...financialData } = data;
  const [record, created] = await Model.findOrCreate({
    where: { listing_id },
    defaults: { listing_id, ...financialData },
    ...(opts ? { ...opts } : {}),
  });
  
  if (!created) {
    await record.update(financialData, opts);
  }
  
  return record;
};

export {
  findAllListingFinancials,
  findOneListingFinancials,
  findAndCountAllListingFinancials,
  findByListingId,
  createListingFinancials,
  bulkCreateListingFinancials,
  updateListingFinancials,
  deleteListingFinancials,
  upsertListingFinancials,
};
