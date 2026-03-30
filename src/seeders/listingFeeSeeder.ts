import { v4 as uuidv4 } from "uuid";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  findOneListingFees,
  createListingFees,
  bulkCreateListingFees,
} from "@/repositories/ListingFeesRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: false,
  defaults: {},
};

const randDecimal = (min: number, max: number, decimals = 2) =>
  Number((Math.random() * (max - min) + min).toFixed(decimals));

export const seedListingFees = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding ListingFees maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(cfg.maxListings > 0 ? { limit: cfg.maxListings } : {}),
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!listings.length) {
    console.log("→ No listings found; aborting ListingFees seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const listing of listings) {
    try {
      const existing = await findOneListingFees({
        where: { listing_id: listing.id },
      });
      if (existing) {
        continue; // idempotent: skip existing fees record
      }
    } catch (e) {
      // continue and attempt to create if lookup fails
    }

    const base = {
      id: uuidv4(),
      listing_id: listing.id,
      title_fee: listing.title_fee ?? randDecimal(1000, 5000),
      valuation_fee: listing.valuation_fee ?? randDecimal(500, 3000),
      mortgage_fee: listing.mortgage_fee ?? randDecimal(1000, 5000),
      brokerage_fee: listing.brokerage_fee ?? randDecimal(5000, 15000),
      service_charge: listing.service_charge ?? randDecimal(0, 2000),
      maintenance_fee: listing.maintenance_fee ?? randDecimal(0, 5000),
      sinking_fund: listing.sinking_fund ?? randDecimal(0, 5000),
      insurance: listing.insurance ?? randDecimal(0, 5000),
      VAT: listing.VAT ?? Number((Math.random() * 0.18).toFixed(4)),
      corporate_tax:
        listing.corporate_tax ?? Number((Math.random() * 0.3).toFixed(4)),
      exit_fee: listing.exit_fee ?? randDecimal(0, 20000),
      capital_gains_tax: listing.capital_gains_tax ?? randDecimal(0, 20000),
      created_at: now,
      updated_at: now,
    };

    payloads.push({ ...base, ...(cfg.defaults || {}) });
  }

  console.log(
    `→ Prepared ${payloads.length} ListingFees payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return {
      inserted: 0,
      skipped: listings.length - payloads.length,
      errors: 0,
    };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: listings.length, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;
  const insertedIds: string[] = [];
  const skipped = listings.length - payloads.length;

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateListingFees(chunk);
      // bulkCreate may return created instances; collect their listing_ids or ids where possible
      if (Array.isArray(created)) {
        for (const c of created) {
          insertedIds.push(c.listing_id ?? c.listingId ?? c.id);
        }
      }
      inserted += chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateListingFees failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const rec = await createListingFees(p);
          inserted++;
          // capture created id (best-effort)
          insertedIds.push(rec.listing_id ?? rec.listingId ?? rec.id);
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createListingFees failed for listing",
            p.listing_id,
            innerErr
          );
        }
      }
    }
  }

  // Summary logs and return value for programmatic checks
  console.log(
    `→ Done. inserted=${inserted} skipped=${skipped} errors=${errors}`
  );
  if (insertedIds.length) {
    console.log(
      `→ Inserted listing_ids (sample 10):`,
      insertedIds.slice(0, 10)
    );
  }

  return { inserted, skipped, errors, insertedIds };
};
