import { v4 as uuidv4 } from "uuid";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  findOneListingFinancials,
  createListingFinancials,
  bulkCreateListingFinancials,
} from "@/repositories/ListingFinancialsRepository";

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

const maybeNull = <T>(value: T, chanceNull = 0.2): T | null =>
  Math.random() < chanceNull ? null : value;

export const seedListingFinancials = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding ListingFinancials maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(cfg.maxListings > 0 ? { limit: cfg.maxListings } : {}),
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!listings.length) {
    console.log("→ No listings found; aborting ListingFinancials seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const listing of listings) {
    try {
      const existing = await findOneListingFinancials({
        where: { listing_id: listing.id },
      });
      if (existing) continue;
    } catch (e) {
      // lookup failed — proceed to prepare payload
    }

    // Generate plausible defaults; prefer using listing-provided values when available
    const price = Number(listing.price ?? 1000000);
    const gross_yield_pct = maybeNull(
      Number(randDecimal(4, 10, 4).toFixed(4)),
      0.05
    );
    const net_yield_pct = maybeNull(
      Number(
        (gross_yield_pct
          ? Math.max(0, gross_yield_pct - randDecimal(0.5, 2, 4))
          : randDecimal(3, 8, 4)
        ).toFixed(4)
      ),
      0.05
    );
    const NOI = maybeNull(
      Number((((price * (gross_yield_pct ?? 6)) / 100 / 12) * 12).toFixed(2)),
      0.1
    );
    const IRR_pct = maybeNull(Number(randDecimal(6, 20, 4).toFixed(4)), 0.3);
    const ROI_pct = maybeNull(Number(randDecimal(6, 25, 4).toFixed(4)), 0.3);
    const DSCR_ratio = maybeNull(
      Number(randDecimal(1.0, 2.5, 4).toFixed(4)),
      0.2
    );
    const LTV_pct = maybeNull(Number(randDecimal(40, 80, 4).toFixed(4)), 0.2);
    const EMI_monthly = maybeNull(
      Number(randDecimal(5000, 50000, 2).toFixed(2)),
      0.3
    );
    const cash_flow = maybeNull(
      Number(randDecimal(-5000, 50000, 2).toFixed(2)),
      0.25
    );
    const equity_multiple = maybeNull(
      Number(randDecimal(1.0, 3.0, 4).toFixed(4)),
      0.3
    );
    const vacancy_rate_pct = maybeNull(
      Number(randDecimal(0, 10, 4).toFixed(4)),
      0.2
    );
    const operating_expense_ratio_pct = maybeNull(
      Number(randDecimal(5, 30, 4).toFixed(4)),
      0.2
    );
    const effective_interest_rate_pct = maybeNull(
      Number(randDecimal(3, 10, 4).toFixed(4)),
      0.3
    );

    const rec = {
      id: uuidv4(),
      listing_id: listing.id,
      gross_yield_pct,
      net_yield_pct,
      NOI,
      IRR_pct,
      ROI_pct,
      DSCR_ratio,
      LTV_pct,
      EMI_monthly,
      cash_flow,
      equity_multiple,
      vacancy_rate_pct,
      operating_expense_ratio_pct,
      effective_interest_rate_pct,
      calculation_version: "v1.0",
      calculated_at: now,
      created_at: now,
      updated_at: now,
    };

    payloads.push({ ...rec, ...(cfg.defaults || {}) });
  }

  console.log(
    `→ Prepared ${payloads.length} ListingFinancials payloads (sample 3):`,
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
      const created = await bulkCreateListingFinancials(chunk);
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
        "✗ bulkCreateListingFinancials failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const created = await createListingFinancials(p);
          inserted++;
          insertedIds.push(
            created.listing_id ?? created.listingId ?? created.id
          );
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createListingFinancials failed for listing",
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
