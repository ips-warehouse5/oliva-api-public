import { Transaction } from "sequelize";
import { upsertListingLabels } from "@/repositories/ListingLabelsRepository";
import { upsertListingSEO } from "@/repositories/ListingSEORepository";
import { upsertListingMedia } from "@/repositories/ListingMediaRepository";
import { upsertResaleDetailsByListingId } from "@/repositories/ResaleRepository";

export const updateResaleDetails = async (
  listing_id: string,
  details: {
    country?: string;
    city?: string;
    district?: string;
    geo_point?: { lat: number; lng: number };
    description?: string;
    value_proposition?: string[];
    // Standardized property fields
    area_sqm?: number;
    bedrooms?: number;
    total_rooms?: number;
    price?: number;
    price_currency?: string;
  },
  transaction: Transaction
) => {
  return upsertResaleDetailsByListingId(
    { listing_id, ...details },
    { transaction }
  );
};

export const updateResaleSeo = async (
  listing_id: string,
  seo: {
    slug: string;
    meta_title: string;
    meta_description: string;
    canonical_url: string;
    schema_json_ld?: object;
  },
  transaction: Transaction
) => {
  return upsertListingSEO({ listing_id, ...seo }, { transaction });
};

export const updateResaleMedia = async (
  listing_id: string,
  media: {
    photos?: string[];
    video_links?: string[];
    floorplans?: string[];
    investment_memo?: string;
  },
  transaction: Transaction
) => {
  return upsertListingMedia({ listing_id, ...media }, { transaction });
};

export const overrideResaleLabels = async (
  listing_id: string,
  labels: string[],
  transaction: Transaction
) => {
  return upsertListingLabels({ listing_id, labels }, { transaction });
};
