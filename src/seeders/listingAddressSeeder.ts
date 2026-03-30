// src/seeders/seedListingAddresses.ts
import { v4 as uuidv4 } from "uuid";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  bulkCreateListingAddresses,
  createListingAddress,
  findOneListingAddress,
} from "@/repositories/ListingAddressesRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  overrides?: Record<string, Partial<any>>; // listingId => partial address fields
};

const DEFAULTS = {
  maxListings: 0,
  dryRun: false,
  overrides: {},
};

const SAMPLE_NEIGHBORHOODS = [null]; // fill if you have neighborhood ids
const SAMPLE_COUNTRIES = ["IN", "US", "GB"];
const SAMPLE_CITY = ["Chengalpattu", "Bengaluru", "Mumbai", "Delhi"];

const now = () => new Date();

const makeAddressForListing = (listing: any, overrides: Partial<any> = {}) => {
  const base = {
    id: uuidv4(),
    listing_id: listing.id,
    address_line1:
      listing.address_line1 ??
      `Unit ${Math.floor(Math.random() * 300) + 1}, ${
        listing.project_name ?? "Sample Project"
      }`,
    address_line2: null,
    country:
      listing.country ??
      SAMPLE_COUNTRIES[Math.floor(Math.random() * SAMPLE_COUNTRIES.length)],
    state_province: listing.state_province ?? null,
    city:
      listing.city ??
      SAMPLE_CITY[Math.floor(Math.random() * SAMPLE_CITY.length)],
    district: null,
    postal_code: listing.postal_code ?? null,
    geo_point: listing.geo_point ?? null,
    map_display_label: listing.map_display_label ?? null,
    location_accuracy: "precise",
    neighborhood_id:
      listing.neighborhood_id ??
      SAMPLE_NEIGHBORHOODS[
        Math.floor(Math.random() * SAMPLE_NEIGHBORHOODS.length)
      ],
    created_at: now(),
    updated_at: now(),
  };
  return { ...base, ...(overrides || {}) };
};

export const seedListingAddresses = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding listing_addresses maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(cfg.maxListings > 0 ? { limit: cfg.maxListings } : {}),
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!listings.length) {
    console.log("→ No listings found; aborting listing_addresses seeder");
    return;
  }

  const payloads: any[] = [];
  for (const l of listings) {
    // skip if address already exists (idempotency)
    try {
      const existing = await findOneListingAddress({
        where: { listing_id: l.id },
      });
      if (existing) {
        continue;
      }
    } catch (e) {
      // continue to try create if lookup fails
    }

    const overrides =
      cfg.overrides && cfg.overrides[l.id] ? cfg.overrides[l.id] : {};
    const p = makeAddressForListing(l, overrides);

    // Respect DB uniqueness: ensure listing_id present
    if (!p.listing_id) continue;
    payloads.push(p);
  }

  console.log(
    `→ Prepared ${payloads.length} listing_address payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return;
  }

  if (payloads.length === 0) {
    console.log("→ Nothing to insert.");
    return;
  }

  // bulk insert with fallback
  const CHUNK = 500;
  let inserted = 0;
  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      await bulkCreateListingAddresses(chunk);
      inserted += chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateListingAddresses failed for chunk, falling back to single creates",
        err
      );
      for (const p of chunk) {
        try {
          await createListingAddress(p);
          inserted++;
        } catch (innerErr) {
          console.error(
            "✗ createListingAddress failed for payload",
            p.listing_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted}`);
};
