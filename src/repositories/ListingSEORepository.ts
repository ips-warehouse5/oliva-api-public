import "@/models";
import * as modelsModule from "@/models";
import { slugify } from "@/helpers/common";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.ListingSEO) {
    return (modelsModule as any).db.ListingSEO;
  }
  if ((modelsModule as any).ListingSEO) {
    return (modelsModule as any).ListingSEO;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.ListingSEO
  ) {
    return (modelsModule as any).sequelize.models.ListingSEO;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.ListingSEO) {
    return def.models.ListingSEO;
  }
  if (def && def.db && def.db.ListingSEO) {
    return def.db.ListingSEO;
  }
  throw new Error(
    "ListingSEORepository: cannot resolve ListingSEO model from '@/models'"
  );
};

const Model = resolveModel();

const findAllListingSEO = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneListingSEO = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllListingSEO = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByListingId = (listingId: string, args?: any) =>
  Model.findAll({
    where: { listing_id: listingId },
    ...(args ? { ...args } : {}),
  });

const createListingSEO = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateListingSEO = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateListingSEO = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteListingSEO = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

const upsertListingSEO = async (data: any, opts?: any) => {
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

const preloadSlugMap = async (): Promise<Map<string, number>> => {
  const rows = await Model.findAll({
    attributes: ["slug"],
    where: {
      deleted_at: null,
    },
    raw: true,
  });

  const map = new Map<string, number>();

  for (const row of rows) {
    if (!row.slug) continue;

    const match = row.slug.match(/^(.*?)(?:-(\d+))?$/);
    if (!match) continue;

    const base = match[1];
    const num = match[2] ? Number(match[2]) : 0;

    const currentMax = map.get(base) ?? 0;
    map.set(base, Math.max(currentMax, num));
  }

  return map;
}

const generateUniqueSlugFromMap = (
  name: string,
  slugMap: Map<string, number>
): string => {
  const baseSlug = slugify(name);

  const currentCount = slugMap.get(baseSlug) ?? 0;

  let finalSlug;
  if (currentCount === 0) {
    finalSlug = baseSlug;
  } else {
    finalSlug = `${baseSlug}-${currentCount + 1}`;
  }

  slugMap.set(baseSlug, currentCount + 1);

  return finalSlug;
}

export {
  findAllListingSEO,
  findOneListingSEO,
  findAndCountAllListingSEO,
  findByListingId,
  createListingSEO,
  bulkCreateListingSEO,
  updateListingSEO,
  deleteListingSEO,
  upsertListingSEO,
  preloadSlugMap,
  generateUniqueSlugFromMap,
};
