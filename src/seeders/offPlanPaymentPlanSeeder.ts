import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import {
  findAllOffPlanPaymentPlan,
  findOneOffPlanPaymentPlan,
  createOffPlanPaymentPlan,
  bulkCreateOffPlanPaymentPlan,
} from "@/repositories/OffPlanPaymentPlanRepository";
import { findAllListing } from "@/repositories/ListingRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  plansPerListing?: number;
  deterministicIds?: boolean; // use deterministic ids (uuidv5-like) if true
  chunkSize?: number;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: true,
  plansPerListing: 1,
  deterministicIds: false,
  chunkSize: 200,
};

const pickPlanOption = (i: number) => (i % 2 === 0 ? "standard" : "early-bird");

const sampleMilestones = (listingId: string, optionIndex: number) =>
  [
    { title: "Booking", amount_pct: 10 },
    { title: "Foundation", amount_pct: 20 },
    { title: "Structure", amount_pct: 30 },
    { title: "Finishing", amount_pct: 40 },
  ].map((m, idx) => ({
    ...m,
    title: `${m.title} ${optionIndex + 1}`,
    milestone_id: `${listingId}-${optionIndex}-${idx}`,
  }));

const samplePercentages = (milestones: any[]) =>
  milestones.map((m) => m.amount_pct);

const sampleDates = (start: Date, n: number) =>
  Array.from({ length: n }).map((_, i) =>
    new Date(start.getTime() + i * 30 * 24 * 60 * 60 * 1000).toISOString()
  );

/** lightweight deterministic id: sha1(listingId + ':' + planOption) -> UUID v4-formatted hex */
const deterministicUuid = (seed: string) => {
  const hash = crypto.createHash("sha1").update(seed).digest("hex"); // 40 hex
  // format into UUID v4-like string (not true v5 but stable)
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    hash.slice(12, 16),
    hash.slice(16, 20),
    hash.slice(20, 32),
  ].join("-");
};

export const seedPlansForAllListings = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) } as Required<SeedOpts>;
  console.log(
    `→ Seed OffPlanPaymentPlan for listings: maxListings=${cfg.maxListings} dryRun=${cfg.dryRun} plansPerListing=${cfg.plansPerListing}`
  );

  // 1) discover listings from DB (paged)
  const pageSize = 500;
  let page = 0;
  let discoveredListingIds: string[] = [];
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
    for (const l of listings) discoveredListingIds.push(l.id);
    page++;
    if (cfg.maxListings > 0 && discoveredListingIds.length >= cfg.maxListings) {
      discoveredListingIds = discoveredListingIds.slice(0, cfg.maxListings);
      break;
    }
    if (listings.length < pageSize) break;
  }

  if (!discoveredListingIds.length) {
    console.log("→ No listings found to seed. Aborting.");
    return { prepared: 0, inserted: 0, skipped: 0, errors: 0 };
  }

  console.log(
    `→ Discovered ${discoveredListingIds.length} listings (sample 10):`,
    discoveredListingIds.slice(0, 10)
  );

  // 2) prepare payloads, skipping existing (listing_id + plan_option)
  const now = new Date();
  const payloads: any[] = [];
  const skippedBecauseExists: string[] = [];
  for (const listingId of discoveredListingIds) {
    for (let pi = 0; pi < cfg.plansPerListing; pi++) {
      const planOption = pickPlanOption(pi);
      let existing = null;
      try {
        existing = await findOneOffPlanPaymentPlan({
          where: { listing_id: listingId, plan_option: planOption },
        });
      } catch (err) {
        // if lookup fails, assume not exists and continue preparing payload
      }
      if (existing) {
        skippedBecauseExists.push(`${listingId}:${planOption}`);
        continue;
      }

      const milestones = sampleMilestones(listingId, pi);
      const percentages = samplePercentages(milestones);
      const dates = sampleDates(now, milestones.length);

      const id = cfg.deterministicIds
        ? deterministicUuid(`${listingId}:${planOption}`)
        : uuidv4();

      payloads.push({
        id,
        listing_id: listingId,
        plan_option: planOption,
        milestones,
        percentages,
        dates,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} payloads; skipped existing: ${skippedBecauseExists.length}`
  );

  if (cfg.dryRun) {
    console.log(
      "→ Dry run: no writes performed. Sample payloads:",
      payloads.slice(0, 2)
    );
    return {
      prepared: payloads.length,
      skipped: skippedBecauseExists.length,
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
      const created = await bulkCreateOffPlanPaymentPlan(chunk);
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
          const created = await createOffPlanPaymentPlan(p);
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
    `→ Done. inserted=${inserted} skipped=${skippedBecauseExists.length} errors=${errors}`
  );
  if (insertedIds.length)
    console.log("→ Inserted ids (sample 10):", insertedIds.slice(0, 10));

  return {
    prepared: payloads.length,
    inserted,
    skipped: skippedBecauseExists.length,
    errors,
    insertedIds,
  };
};
