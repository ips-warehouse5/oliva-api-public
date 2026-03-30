import { findAllListing } from "@/repositories/ListingRepository";
import {
  bulkCreateInventory,
  createInventory,
  findAllInventory,
} from "@/repositories/inventoryRepository";

/**
 * Seed inventory rows for Gulf listings with dynamic market detection.
 * - Idempotent: skips listings with existing inventory
 * - Assigns market dynamically based on listing metadata
 * - Supports per-listing overrides
 */
export const seedInventoryForListings = async (
  limit = 100,
  overrides: Record<string, any> = {}
) => {
  const now = new Date();

  // Step 1: Fetch listings (assumes metadata or name contains region info)
  const resp = await findAllListing({
    where: { deleted_at: null },
    limit,
  });

  const listings = Array.isArray(resp) ? resp : resp?.rows ?? [];
  if (!listings.length) {
    console.log("→ No listings found to seed inventory");
    return;
  }

  // Step 2: Prepare candidate inventory rows with dynamic market detection
  const inferMarket = (listing: any): string => {
    const name = listing.name?.toLowerCase() || "";
    const region = listing.metadata?.region?.toLowerCase() || "";

    if (
      region.includes("saudi") ||
      name.includes("riyadh") ||
      name.includes("ksa")
    )
      return "SA";
    if (region.includes("dubai") || name.includes("dubai")) return "AE";
    if (region.includes("abu dhabi") || name.includes("abu dhabi")) return "AE";
    if (region.includes("sharjah") || name.includes("sharjah")) return "AE";
    return "AE"; // default to AE if unknown
  };

  const candidates = listings.map((l: any) => {
    const market = inferMarket(l);
    const base = {
      listing_id: l.id,
      project_name: l.name || "Gulf Listing",
      market,
      typology: "studio",
      price: 1000000,
      yield_min: 4.0,
      yield_max: 7.0,
      status: "available",
      created_at: now,
      updated_at: now,
    };
    return { ...base, ...(overrides[l.id] || {}) };
  });

  // Step 3: Check for existing inventory rows
  const listingIds = candidates.map((c) => c.listing_id);
  let existingRows: any[] = [];
  try {
    const existingResp = await findAllInventory({
      where: { listing_id: listingIds },
    });
    existingRows = Array.isArray(existingResp)
      ? existingResp
      : existingResp?.rows ?? [];
  } catch (err) {
    console.warn("→ Warning: failed to query existing inventory rows", err);
  }

  const existingIds = new Set(existingRows.map((r: any) => r.listing_id));
  const toCreate = candidates.filter((c) => !existingIds.has(c.listing_id));

  if (!toCreate.length) {
    console.log("→ All listings already have inventory rows");
    return;
  }

  console.log(
    `→ Creating ${toCreate.length} inventory rows (skipping ${existingIds.size} existing)`
  );

  // Step 4: Bulk insert with fallback
  const CHUNK = 200;
  let inserted = 0;

  for (let i = 0; i < toCreate.length; i += CHUNK) {
    const chunk = toCreate.slice(i, i + CHUNK);
    try {
      await bulkCreateInventory(chunk);
      inserted += chunk.length;
      console.log(`  ✓ Bulk inserted ${chunk.length} rows`);
    } catch (bulkErr) {
      console.warn(
        "  ✗ Bulk insert failed, falling back to single inserts",
        bulkErr
      );
      for (const row of chunk) {
        try {
          if (existingIds.has(row.listing_id)) continue;
          await createInventory(row);
          inserted++;
        } catch (err) {
          console.error(`    ✗ Failed to insert ${row.listing_id}`, err);
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted} skipped=${existingIds.size}`);
};
