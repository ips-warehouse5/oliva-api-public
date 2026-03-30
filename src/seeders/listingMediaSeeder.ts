import { v4 as uuidv4 } from "uuid";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  findOneListingMedia,
  createListingMedia,
  bulkCreateListingMedia,
} from "@/repositories/ListingMediaRepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  defaults?: Partial<any>;
  photosPerListing?: number;
  includeFloorplans?: boolean;
  includeVideo?: boolean;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: false,
  defaults: {},
  photosPerListing: 5,
  includeFloorplans: true,
  includeVideo: true,
};

const samplePhotoUrls = (listingId: string, n: number) =>
  Array.from({ length: n }).map(
    (_, i) => `https://cdn.example.com/listings/${listingId}/photo_${i + 1}.jpg`
  );

const sampleVideoLinks = (listingId: string) => [
  `https://video.example.com/watch/${listingId}`,
  `https://vimeo.com/${listingId.slice(0, 8)}`,
];

const sampleFloorplans = (listingId: string) => [
  `https://cdn.example.com/listings/${listingId}/floorplan_1.pdf`,
];

export const seedListingMedia = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding ListingMedia maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(cfg.maxListings > 0 ? { limit: cfg.maxListings } : {}),
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!listings.length) {
    console.log("→ No listings found; aborting ListingMedia seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const listing of listings) {
    try {
      const existing = await findOneListingMedia({
        where: { listing_id: listing.id },
      });
      if (existing) continue; // idempotent: skip if already present
    } catch (e) {
      // lookup failed — proceed to prepare payload
    }

    const photos = samplePhotoUrls(listing.id, cfg.photosPerListing);
    const video_links = cfg.includeVideo ? sampleVideoLinks(listing.id) : null;
    const floorplans = cfg.includeFloorplans
      ? sampleFloorplans(listing.id)
      : null;

    const rec = {
      id: uuidv4(),
      listing_id: listing.id,
      photos,
      video_links,
      floorplans,
      investment_memo:
        listing.investment_memo ??
        `Investment memo for ${listing.title ?? listing.id}`,
      created_at: now,
      updated_at: now,
    };

    payloads.push({ ...rec, ...(cfg.defaults || {}) });
  }

  console.log(
    `→ Prepared ${payloads.length} ListingMedia payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return { prepared: payloads.length, sample: payloads.slice(0, 3) };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;
  let skipped = 0;
  const insertedListingIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateListingMedia(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      if (Array.isArray(created)) {
        for (const c of created)
          insertedListingIds.push(c.listing_id ?? c.listingId ?? c.id);
      } else {
        for (const p of chunk) insertedListingIds.push(p.listing_id ?? p.id);
      }
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateListingMedia failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const existing = await findOneListingMedia({
            where: { listing_id: p.listing_id },
          });
          if (existing) {
            skipped++;
            continue;
          }
        } catch (e) {
          // ignore lookup error
        }
        try {
          const created = await createListingMedia(p);
          inserted++;
          insertedListingIds.push(
            created.listing_id ?? created.listingId ?? created.id
          );
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createListingMedia failed for listing",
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
  if (insertedListingIds.length) {
    console.log(
      "→ Inserted listing_ids (sample 10):",
      insertedListingIds.slice(0, 10)
    );
  }

  return { inserted, skipped, errors, insertedListingIds };
};
