import { Transaction } from "sequelize";
import { upsertNeighborhoodByListingId } from "@/repositories/NeighborhoodRepository";

export const updateNeighborhoodDetails = async (
  listing_id: string,
  details: {
    name?: string;
    description?: string;
    highlights?: string[];
    geo_point?: { lat: number; lng: number };
  },
  transaction: Transaction
) => {
  return upsertNeighborhoodByListingId(
    { listing_id, ...details },
    { transaction }
  );
};
