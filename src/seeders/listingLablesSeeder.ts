import { v4 as uuidv4 } from "uuid";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  findOneListingLabels,
  createListingLabels,
  bulkCreateListingLabels,
} from "@/repositories/ListingLabelsRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  defaults?: Partial<any>;
  ruleVersion?: string;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: false,
  defaults: {},
  ruleVersion: "v1.0",
};

const sampleLabelsFor = (listing: any) => {
  const price = Number(listing.price ?? 0);
  const labels: any[] = [];

  if (price && price < 500000) labels.push({ key: "affordable", score: 0.9 });
  if (price && price >= 500000 && price < 2000000)
    labels.push({ key: "mid_market", score: 0.6 });
  if (price && price >= 2000000) labels.push({ key: "premium", score: 0.8 });
  if (listing.market === "unknown")
    labels.push({ key: "needs_market", score: 0.5 });

  // synthetic examples
  labels.push({ key: "has_amenities", score: Math.random() < 0.5 ? 0.7 : 0.2 });
  return labels;
};

export const seedListingLabels = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding ListingLabels maxListings=${cfg.maxListings} dryRun=${cfg.dryRun} ruleVersion=${cfg.ruleVersion}`
  );

  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(cfg.maxListings > 0 ? { limit: cfg.maxListings } : {}),
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!listings.length) {
    console.log("→ No listings found; aborting ListingLabels seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const listing of listings) {
    try {
      const existing = await findOneListingLabels({
        where: { listing_id: listing.id },
      });
      if (existing) continue; // idempotent: skip existing labels
    } catch (e) {
      // lookup failed — proceed to prepare payload
    }

    const labels = sampleLabelsFor(listing);
    const rec = {
      id: uuidv4(),
      listing_id: listing.id,
      labels,
      rule_version: cfg.ruleVersion,
      generated_at: now,
      created_at: now,
      updated_at: now,
    };

    payloads.push({ ...rec, ...(cfg.defaults || {}) });
  }

  console.log(
    `→ Prepared ${payloads.length} ListingLabels payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return {
      inserted: 0,
      skipped: listings.length - payloads.length,
      errors: 0,
      sample: payloads.slice(0, 3),
    };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: listings.length, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;
  let skipped = listings.length - payloads.length;
  const insertedIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateListingLabels(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      if (Array.isArray(created)) {
        for (const c of created)
          insertedIds.push(c.listing_id ?? c.listingId ?? c.id);
      } else {
        for (const p of chunk) insertedIds.push(p.listing_id ?? p.id);
      }
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateListingLabels failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const created = await createListingLabels(p);
          inserted++;
          insertedIds.push(
            created.listing_id ?? created.listingId ?? created.id
          );
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createListingLabels failed for listing",
            p.listing_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(
    `→ Done. inserted=${inserted} skipped=${skipped} errors=${errors}`
  );
  if (insertedIds.length) {
    console.log(
      "→ Inserted listing_ids (sample 10):",
      insertedIds.slice(0, 10)
    );
  }

  return { inserted, skipped, errors, insertedIds };
};
