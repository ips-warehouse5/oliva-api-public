import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.ListingLabels) {
    return (modelsModule as any).db.ListingLabels;
  }
  if ((modelsModule as any).ListingLabels) {
    return (modelsModule as any).ListingLabels;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.ListingLabels
  ) {
    return (modelsModule as any).sequelize.models.ListingLabels;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.ListingLabels) {
    return def.models.ListingLabels;
  }
  if (def && def.db && def.db.ListingLabels) {
    return def.db.ListingLabels;
  }
  throw new Error(
    "ListingLabelsRepository: cannot resolve ListingLabels model from '@/models'"
  );
};

const Model = resolveModel();

const findAllListingLabels = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneListingLabels = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllListingLabels = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByListingId = (listingId: string, args?: any) =>
  Model.findAll({
    where: { listing_id: listingId },
    ...(args ? { ...args } : {}),
  });

const createListingLabels = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateListingLabels = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateListingLabels = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteListingLabels = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

const upsertListingLabels = async (
  data: { listing_id: string; labels: string[]; rule_version?: string },
  opts?: any
) => {
  const { listing_id, labels, rule_version } = data;

  const existing = await Model.findOne({
    where: { listing_id },
    order: [["generated_at", "DESC"]],
    ...(opts ? { ...opts } : {}),
  });

  if (existing) {
    return Model.update(
      {
        labels,
        rule_version: rule_version || existing.rule_version,
        generated_at: new Date(),
      },
      {
        where: { id: existing.id },
        ...(opts ? { ...opts } : {}),
      }
    );
  }

  return Model.create(
    {
      listing_id,
      labels,
      rule_version: rule_version || "manual",
      generated_at: new Date(),
    },
    { ...(opts ? { ...opts } : {}) }
  );
};


export {
  findAllListingLabels,
  findOneListingLabels,
  findAndCountAllListingLabels,
  findByListingId,
  createListingLabels,
  bulkCreateListingLabels,
  updateListingLabels,
  deleteListingLabels,
  upsertListingLabels
};
