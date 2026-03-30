// src/seeders/seedOffPlanUnits.ts
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import {
  findUnitsByListingId,
  bulkCreateOffPlanUnits,
  createOffPlanUnit,
} from "@/repositories/OffPlanUnitsRepository";
import { findAllListing } from "@/repositories/ListingRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  deterministicIds?: boolean;
  chunkSize?: number;
  unitsPerListing?: number;
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: true,
  deterministicIds: false,
  chunkSize: 200,
  unitsPerListing: 3,
  defaults: {},
};

const deterministicUuid = (seed: string) => {
  const hash = crypto.createHash("sha1").update(seed).digest("hex");
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    hash.slice(12, 16),
    hash.slice(16, 20),
    hash.slice(20, 32),
  ].join("-");
};

const sampleUnit = (listingId: string, idx: number, defaults: any) => {
  const baseCode = defaults.unit_code_prefix ?? "U";
  const code = `${baseCode}-${idx + 1}`;
  return {
    unit_code: code,
    name: defaults.name ?? `Unit ${idx + 1}`,
    unit_type: defaults.unit_type ?? (idx === 0 ? "apartment" : "apartment"),
    subtype: defaults.subtype ?? (idx === 0 ? "2BHK" : "1BHK"),
    floor: defaults.floor ?? `${idx + 1}`,
    net_area_sqm: defaults.net_area_sqm ?? (idx === 0 ? 75.5 : 50.0),
    gross_area_sqm: defaults.gross_area_sqm ?? (idx === 0 ? 85.0 : 60.0),
    price: defaults.price ?? (idx === 0 ? 12000000 : 8000000),
    currency: defaults.currency ?? "INR",
    availability_status: defaults.availability_status ?? "available",
    bedrooms: defaults.bedrooms ?? (idx === 0 ? 2 : 1),
    bathrooms: defaults.bathrooms ?? (idx === 0 ? 2 : 1),
    layout: defaults.layout ?? null,
    features: defaults.features ?? ["balcony", "modular kitchen"],
    images: defaults.images ?? [],
    floorplan_url: defaults.floorplan_url ?? null,
    brochure_url: defaults.brochure_url ?? null,
  };
};

export const seedOffPlanUnits = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) } as Required<SeedOpts>;
  console.log(
    `→ Seed OffPlanUnits: maxListings=${cfg.maxListings} dryRun=${cfg.dryRun} unitsPerListing=${cfg.unitsPerListing}`
  );

  // 1) discover listings (paged)
  const pageSize = 500;
  let page = 0;
  const discovered: string[] = [];
  while (true) {
    const listings = await findAllListing({
      where: { deleted_at: null },
      limit: pageSize,
      offset: page * pageSize,
      attributes: ["id"],
      order: [["created_at", "ASC"]],
    });
    if (!Array.isArray(listings) || listings.length === 0) break;
    for (const l of listings) discovered.push(l.id);
    page++;
    if (cfg.maxListings > 0 && discovered.length >= cfg.maxListings) {
      discovered.splice(cfg.maxListings);
      break;
    }
    if (listings.length < pageSize) break;
  }

  if (!discovered.length) {
    console.log("→ No listings discovered. Aborting.");
    return { prepared: 0, inserted: 0, skipped: 0, errors: 0 };
  }

  console.log(
    `→ Discovered ${discovered.length} listings (sample 10):`,
    discovered.slice(0, 10)
  );

  // 2) prepare payloads while skipping units that already exist by unit_code for the listing
  const now = new Date().toISOString();
  const payloads: any[] = [];
  const skipped: string[] = [];

  for (const listingId of discovered) {
    // existing unit codes for listing to avoid duplicates
    let existingUnits: any[] = [];
    try {
      existingUnits = (await findUnitsByListingId(listingId)) || [];
    } catch (e) {
      existingUnits = [];
    }
    const existingCodes = new Set(
      existingUnits.map((u: any) => u.unit_code).filter(Boolean)
    );

    for (let ui = 0; ui < cfg.unitsPerListing; ui++) {
      const unitSeed = sampleUnit(listingId, ui, cfg.defaults);
      const unitCode = unitSeed.unit_code;
      if (unitCode && existingCodes.has(unitCode)) {
        skipped.push(`${listingId}:${unitCode}`);
        continue;
      }

      const id = cfg.deterministicIds
        ? deterministicUuid(`${listingId}:${unitCode}`)
        : uuidv4();
      payloads.push({
        id,
        listing_id: listingId,
        ...unitSeed,
        created_at: now,
        updated_at: now,
        deleted_at: null,
      });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} unit payloads; skipped existing units: ${skipped.length}`
  );
  if (cfg.dryRun) {
    console.log("→ Dry run: sample payloads:", payloads.slice(0, 2));
    return {
      prepared: payloads.length,
      skipped: skipped.length,
      sample: payloads.slice(0, 2),
    };
  }

  // 3) insert in chunks with fallback to per-item create
  const CHUNK = cfg.chunkSize;
  let inserted = 0;
  let errors = 0;
  const insertedIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateOffPlanUnits(chunk, {
        returning: true,
        ignoreDuplicates: true,
      });
      const count = Array.isArray(created) ? created.length : chunk.length;
      inserted += count;
      if (Array.isArray(created)) {
        for (const c of created) insertedIds.push(c.id ?? c.listing_id);
      } else {
        for (const p of chunk) insertedIds.push(p.id ?? p.listing_id);
      }
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreate failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const created = await createOffPlanUnit(p);
          inserted++;
          insertedIds.push(created.id ?? created.listing_id);
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ create failed for unit",
            p.listing_id,
            p.unit_code,
            innerErr
          );
        }
      }
    }
  }

  console.log(
    `→ Done. inserted=${inserted} skipped=${skipped.length} errors=${errors}`
  );
  if (insertedIds.length)
    console.log("→ Inserted ids (sample 10):", insertedIds.slice(0, 10));
  return {
    prepared: payloads.length,
    inserted,
    skipped: skipped.length,
    errors,
    insertedIds,
  };
};
