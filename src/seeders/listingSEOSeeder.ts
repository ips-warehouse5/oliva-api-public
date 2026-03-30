import { v4 as uuidv4 } from "uuid";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  findOneListingSEO,
  createListingSEO,
  bulkCreateListingSEO,
} from "@/repositories/ListingSEORepository";

type SeedOpts = {
  maxListings?: number; // 0 = all
  dryRun?: boolean;
  defaults?: Partial<any>;
  slugify?: (title: string, id: string) => string;
};

const DEFAULTS: Required<SeedOpts> = {
  maxListings: 0,
  dryRun: false,
  defaults: {},
  slugify: (title: string, id: string) =>
    `${(title || "listing")
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")}-${id.slice(0, 8)}`,
};

const sampleMetaTitle = (listing: any) =>
  listing.title
    ? `${listing.title} — Investment Property`
    : `Investment Listing ${listing.id.slice(0, 8)}`;

const sampleMetaDescription = (listing: any) =>
  listing.summary ||
  (listing.title
    ? `${listing.title} available for investment. Learn location, yields and details.`
    : "Investment property listing with yield and details.");

export const seedListingSEO = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding ListingSEO maxListings=${cfg.maxListings} dryRun=${cfg.dryRun}`
  );

  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(cfg.maxListings > 0 ? { limit: cfg.maxListings } : {}),
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!listings.length) {
    console.log("→ No listings found; aborting ListingSEO seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const listing of listings) {
    try {
      const existing = await findOneListingSEO({
        where: { listing_id: listing.id },
      });
      if (existing) continue; // idempotent: skip existing SEO row
    } catch (e) {
      // ignore lookup error and proceed
    }

    const title = sampleMetaTitle(listing);
    const description = sampleMetaDescription(listing);
    const slug = cfg.slugify(title, listing.id);
    const canonical =
      listing.canonical_url ?? `https://www.example.com/listings/${slug}`;
    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: listing.title ?? `Listing ${listing.id.slice(0, 8)}`,
      description,
      url: canonical,
      offers: listing.price
        ? {
            "@type": "Offer",
            price: Number(listing.price),
            priceCurrency: listing.currency ?? "INR",
          }
        : undefined,
    };

    const rec = {
      id: uuidv4(),
      listing_id: listing.id,
      slug,
      meta_title: title,
      meta_description: description,
      canonical_url: canonical,
      schema_json_ld: schema,
      created_at: now,
      updated_at: now,
    };

    payloads.push({ ...rec, ...(cfg.defaults || {}) });
  }

  console.log(
    `→ Prepared ${payloads.length} ListingSEO payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return { prepared: payloads.length, sample: payloads.slice(0, 3) };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: listings.length, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;
  let skipped = listings.length - payloads.length;
  const insertedListingIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateListingSEO(chunk);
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
        "✗ bulkCreateListingSEO failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const created = await createListingSEO(p);
          inserted++;
          insertedListingIds.push(
            created.listing_id ?? created.listingId ?? created.id
          );
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createListingSEO failed for listing",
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
