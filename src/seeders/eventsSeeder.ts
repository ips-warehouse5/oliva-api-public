// src/seeders/seedEvents.ts
import "@/models"; // ensure models are registered before repositories run
import { v4 as uuidv4 } from "uuid";
import { bulkCreateEvents, createEvent } from "@/repositories/eventsRepository"; // ensure path/name match your repo
import { findAllUser } from "@/repositories/UserRepository"; // use exact export name
import { findAllListing } from "@/repositories/ListingRepository"; // use exact export name

const DEFAULT_EVENTS_PER_USER = 5;
const EVENT_TYPES = [
  "viewed",
  "shortlisted",
  "dismissed",
  "clicked_contact",
] as const;
type EventType = (typeof EVENT_TYPES)[number];

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const seedEvents = async (opts?: {
  eventsPerUser?: number;
  startTsRangeDays?: number;
  dryRun?: boolean;
  sampleUserLimit?: number;
  sampleListingLimit?: number;
}) => {
  const eventsPerUser = opts?.eventsPerUser ?? DEFAULT_EVENTS_PER_USER;
  const startTsRangeDays = opts?.startTsRangeDays ?? 30;
  const dryRun = opts?.dryRun ?? false;
  const sampleUserLimit = opts?.sampleUserLimit ?? 0;
  const sampleListingLimit = opts?.sampleListingLimit ?? 0;

  console.log(
    `→ Seeding events: eventsPerUser=${eventsPerUser} startTsRangeDays=${startTsRangeDays} dryRun=${dryRun}`
  );

  const usersResp = await findAllUser({
    where: { deleted_at: null },
    ...(sampleUserLimit > 0 ? { limit: sampleUserLimit } : {}),
  });
  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    ...(sampleListingLimit > 0 ? { limit: sampleListingLimit } : {}),
  });

  const users = Array.isArray(usersResp) ? usersResp : usersResp?.rows ?? [];
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];

  if (!users.length) {
    console.log("→ No users found; aborting seeder");
    return;
  }
  if (!listings.length) {
    console.log("→ No listings found; aborting seeder");
    return;
  }

  const payloads: any[] = [];

  for (const user of users) {
    for (let i = 0; i < eventsPerUser; i++) {
      const listing = listings[randomInt(0, listings.length - 1)];
      const type = EVENT_TYPES[
        randomInt(0, EVENT_TYPES.length - 1)
      ] as EventType;
      const offsetSec = randomInt(0, startTsRangeDays * 24 * 60 * 60);
      const ts = new Date(Date.now() - offsetSec * 1000);

      payloads.push({
        id: uuidv4(),
        user_id: user.id,
        type,
        listing_id: listing.id,
        ts,
      });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} event payloads (sample 5):`,
    payloads.slice(0, 5)
  );

  if (dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return;
  }

  const CHUNK = 1000;
  let inserted = 0;

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      await bulkCreateEvents(chunk);
      inserted += chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateEvents failed for chunk, falling back to single creates. Error:",
        err
      );
      for (const p of chunk) {
        try {
          await createEvent(p);
          inserted++;
        } catch (innerErr) {
          console.error("✗ createEvent failed for payload", p, innerErr);
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted}`);
};
