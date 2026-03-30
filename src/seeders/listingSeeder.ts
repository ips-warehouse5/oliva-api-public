// src/seeders/seedSampleListings.ts
import { v4 as uuidv4 } from "uuid";
import {
  findAllListing,
  bulkCreateListings,
} from "@/repositories/ListingRepository";

/**
 * Creates sample listings if the DB has fewer than targetCount non-deleted listings.
 * - Idempotent-ish: will only create missing rows to reach targetCount.
 * - Customize template fields as needed (type, currency, locales_enabled, etc).
 */

export const seedSampleListings = async (targetCount = 20) => {
  console.log(`→ Ensuring at least ${targetCount} listings exist`);

  const resp = await findAllListing({
    where: { deleted_at: null },
    limit: targetCount,
  });
  const existing = Array.isArray(resp) ? resp : resp?.rows ?? [];

  if (existing.length >= targetCount) {
    console.log(`→ ${existing.length} listings present, skipping creation`);
    return;
  }

  const toCreate: any[] = [];
  const now = new Date();
  for (let i = 0; i < targetCount - existing.length; i++) {
    toCreate.push({
      id: uuidv4(),
      name: `Sample Listing ${i + 1}`,
      status: "published",
      type: i % 2 === 0 ? "RESALE" : "OFF_PLAN",
      currency: "INR",
      locales_enabled: ["en_IN", "ta_IN"],
      created_at: now,
      updated_at: now,
    });
  }

  if (toCreate.length === 0) {
    console.log("→ Nothing to create");
    return;
  }

  try {
    await bulkCreateListings(toCreate);
    console.log(`→ Created ${toCreate.length} sample listings`);
  } catch (err) {
    console.error(
      "✗ bulkCreateListings failed, falling back to single creates",
      err
    );
    for (const p of toCreate) {
      try {
        await (
          await import("@/repositories/ListingRepository")
        ).createListing(p);
      } catch (innerErr) {
        console.error("✗ Failed to create listing", p, innerErr);
      }
    }
  }
};
