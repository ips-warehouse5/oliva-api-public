import { v4 as uuidv4 } from "uuid";
import { findAllUser } from "@/repositories/UserRepository";
import { findAllListing } from "@/repositories/ListingRepository";
import {
  findOfferByListingAndBuyer,
  bulkCreateOffers,
} from "@/repositories/OfferRepository";

export const seedOffers = async (targetPerListing = 1) => {
  const users = await findAllUser({ where: { deleted_at: null }, limit: 200 });
  const listingsResp = await findAllListing({
    where: { deleted_at: null },
    limit: 500,
  });
  const listings = Array.isArray(listingsResp)
    ? listingsResp
    : listingsResp?.rows ?? [];
  const buyers = Array.isArray(users) ? users : users?.rows ?? [];

  if (!buyers.length || !listings.length) {
    console.log("No users or listings found, skipping offers seeding");
    return;
  }

  const toCreate: any[] = [];
  for (const listing of listings) {
    for (let i = 0; i < targetPerListing; i++) {
      const buyer =
        buyers[
          (i + Math.abs(listing.id?.toString().length || 0)) % buyers.length
        ];
      if (!buyer) continue;

      const exists = await findOfferByListingAndBuyer(listing.id, buyer.id);
      if (exists) continue;

      toCreate.push({
        id: uuidv4(),
        listing_id: listing.id,
        buyer_id: buyer.id,
        amount: Number((Math.random() * 200000 + 50000).toFixed(2)),
        currency: listing.currency || "INR",
        status: "SUBMITTED",
        offer_metadata: { seeded: true },
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });
    }
  }

  if (!toCreate.length) {
    console.log("Offers already present, skipping creation");
    return;
  }

  try {
    await bulkCreateOffers(toCreate);
    console.log(`Created ${toCreate.length} offers`);
  } catch (err) {
    console.error("bulkCreateOffers failed", err);
  }
};

if (require.main === module) {
  seedOffers().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
