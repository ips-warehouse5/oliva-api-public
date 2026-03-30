// src/seeders/seedOffPlanProjectDetails.ts
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import {
  findOneOffPlanProjectDetails,
  bulkCreateOffPlanProjectDetails,
  createOffPlanProjectDetails,
} from "@/repositories/OffPlanProjectDetailsRepository";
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

const sampleValueProposition = (listingId: string) =>
  ["Prime location", "Flexible payment plans", "Quality finishes"].map(
    (s, i) => `${s} ${i + 1}`
  );

const sampleGeoPoint = () => ({ lat: 12.9716, lon: 77.5946 }); // replace with realistic logic if needed

export const seedOffPlanProjectDetails = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) } as Required<SeedOpts>;
  console.log(
    `→ Seed OffPlanProjectDetails: maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  // 1) discover listing ids (paged)
  const pageSize = 500;
  let page = 0;
  const discovered: string[] = [];
  while (true) {
    const limit = pageSize;
    const offset = page * pageSize;
    const listings = await findAllListing({
      where: { deleted_at: null },
      limit,
      offset,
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
    console.log("→ No listings discovered to seed. Aborting.");
    return { prepared: 0, inserted: 0, skipped: 0, errors: 0 };
  }

  console.log(
    `→ Discovered ${discovered.length} listings (sample 10):`,
    discovered.slice(0, 10)
  );

  // 2) prepare payloads skipping existing rows (by listing_id)
  const now = new Date().toISOString();
  const payloads: any[] = [];
  const skipped: string[] = [];
  for (const listingId of discovered) {
    let existing = null;
    try {
      existing = await findOneOffPlanProjectDetails({
        where: { listing_id: listingId },
      });
    } catch (e) {
      // treat errors as non-blocking; proceed to prepare payload
    }
    if (existing) {
      skipped.push(listingId);
      continue;
    }

    const id = cfg.deterministicIds
      ? deterministicUuid(`project:${listingId}`)
      : uuidv4();

    const rec = {
      id,
      listing_id: listingId,
      developer_name: (cfg.defaults as any).developer_name ?? "Acme Developers",
      developer_logo: (cfg.defaults as any).developer_logo ?? null,
      project_name:
        (cfg.defaults as any).project_name ??
        `Project ${listingId.slice(0, 8)}`,
      description:
        (cfg.defaults as any).description ??
        "Sample off-plan project description.",
      value_proposition:
        (cfg.defaults as any).value_proposition ??
        sampleValueProposition(listingId),
      geo_point: (cfg.defaults as any).geo_point ?? sampleGeoPoint(),
      created_at: (cfg.defaults as any).created_at ?? now,
      updated_at: (cfg.defaults as any).updated_at ?? now,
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

  // 3) insert in chunks with fallback
  const CHUNK = cfg.chunkSize;
  let inserted = 0;
  let errors = 0;
  const insertedIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateOffPlanProjectDetails(chunk);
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
          const created = await createOffPlanProjectDetails(p);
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
