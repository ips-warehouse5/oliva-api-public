import { v4 as uuidv4 } from "uuid";
import { findAllOffers } from "@/repositories/OfferRepository";
import {
  findClosingByOffer,
  bulkCreateClosingProcesses,
} from "@/repositories/ClosingProcessRepository";
import { findById } from "@/repositories/ListingRepository";

export const seedClosingProcesses = async () => {
  console.log("Seeding closing processes");
  const offersResp = await findAllOffers({
    where: { status: "SUBMITTED" },
    limit: 500,
  });
  const offers = Array.isArray(offersResp)
    ? offersResp
    : offersResp?.rows ?? [];
  const toCreate: any[] = [];

  for (const offer of offers) {
    const existing = await findClosingByOffer(offer.id);
    if (existing) continue;

    const listing = await findById(offer.listing_id).catch(() => null);
    const flow_type = listing?.type === "OFF_PLAN" ? "OFF_PLAN" : "CASH_BUYER";

    toCreate.push({
      id: uuidv4(),
      flow_type,
      offer_id: offer.id,
      listing_id: offer.listing_id,
      buyer_id: offer.buyer_id,
      current_phase: "OFFER",
      current_status: offer.status || "SUBMITTED",
      deadline_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      metadata: { seeded: true },
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  if (!toCreate.length) {
    console.log("No closing processes to create");
    return;
  }

  try {
    await bulkCreateClosingProcesses(toCreate);
    console.log(`Created ${toCreate.length} closing processes`);
  } catch (err) {
    console.error("bulkCreateClosingProcesses failed", err);
  }
};

if (require.main === module) {
  seedClosingProcesses().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
