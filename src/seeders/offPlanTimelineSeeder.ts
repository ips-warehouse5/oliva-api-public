// src/seeders/seedOffPlanTimeline.ts
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import {
  findTimelineByListingId,
  bulkCreateOffPlanTimeline,
  createOffPlanTimeline,
} from "@/repositories/OffPlanTimelineRepository";
import { findAllListing } from "@/repositories/ListingRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  deterministicIds?: boolean;
  chunkSize?: number;
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: true,
  deterministicIds: false,
  chunkSize: 200,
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

const sampleDates = (base: Date) => {
  const announce = new Date(base.getTime());
  const sales = new Date(base.getTime() + 30 * 24 * 60 * 60 * 1000);
  const delivery = new Date(base.getTime() + 365 * 24 * 60 * 60 * 1000);
  return {
    announce_date: announce.toISOString(),
    sales_date: sales.toISOString(),
    delivery_date: delivery.toISOString(),
  };
};

export const seedOffPlanTimeline = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) } as Required<SeedOpts>;
  console.log(
    `→ Seed OffPlanTimeline: maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  // discover listings (paged)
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

  // prepare payloads skipping existing per listing_id
  const now = new Date();
  const payloads: any[] = [];
  const skipped: string[] = [];

  for (const listingId of discovered) {
    try {
      const existing = await findTimelineByListingId(listingId);
      if (existing) {
        skipped.push(listingId);
        continue;
      }
    } catch (e) {
      // continue to prepare payload if lookup fails
    }

    const dates = sampleDates(now);
    const id = cfg.deterministicIds
      ? deterministicUuid(`timeline:${listingId}`)
      : uuidv4();

    const rec = {
      id,
      listing_id: listingId,
      announce_date: (cfg.defaults as any).announce_date ?? dates.announce_date,
      sales_date: (cfg.defaults as any).sales_date ?? dates.sales_date,
      delivery_date: (cfg.defaults as any).delivery_date ?? dates.delivery_date,
      created_at: (cfg.defaults as any).created_at ?? now.toISOString(),
      updated_at: (cfg.defaults as any).updated_at ?? now.toISOString(),
      deleted_at: null,
    };

    payloads.push(rec);
  }

  console.log(
    `→ Prepared ${payloads.length} payloads; skipped existing: ${skipped.length}`
  );

  if (cfg.dryRun) {
    console.log("→ Dry run: sample payloads:", payloads.slice(0, 2));
    return {
      prepared: payloads.length,
      skipped: skipped.length,
      sample: payloads.slice(0, 2),
    };
  }

  // insert in chunks with per-item fallback
  const CHUNK = cfg.chunkSize;
  let inserted = 0;
  let errors = 0;
  const insertedIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateOffPlanTimeline(chunk, {
        returning: true,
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
        "✗ bulkCreate failed, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const created = await createOffPlanTimeline(p);
          inserted++;
          insertedIds.push(created.id ?? created.listing_id);
        } catch (innerErr) {
          errors++;
          console.error("✗ create failed for listing", p.listing_id, innerErr);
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
