// src/repositories/ResaleRepository.ts
import { db } from "@/models";
import { Transaction } from "sequelize";

const { ResaleListingDetails } = db;

export const findAddressByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return ResaleListingDetails.findOne({
    where: { listing_id: listingId },
    attributes: ["country", "city", "district", "geo_point"],
    include: [
      {
        model: db.Country,
        as: "countryDetails",
        attributes: ["name"],
        required: false
      },
      {
        model: db.City,
        as: "cityDetails",
        attributes: ["name"], 
        required: false
      }
    ],
    transaction: opts.transaction,
  });
};

export const findSpecsByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return ResaleListingDetails.findOne({
    where: { listing_id: listingId },
    attributes: ["built_up_area", "beds"],
    transaction: opts.transaction,
  });
};

export const findDescriptionByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return ResaleListingDetails.findOne({
    where: { listing_id: listingId },
    attributes: ["description", "value_proposition"],
    transaction: opts.transaction,
  });
};

export const upsertResaleDetailsByListingId = async (
  payload: Partial<{
    listing_id: string;
    country?: string | null;
    city?: string | null;
    district?: string | null;
    geo_point?: { lat: number; lng: number } | null;
    built_up_area?: number | null;
    beds?: number | null;
    description?: string | null;
    value_proposition?: string[] | null;
  }>,
  opts: { transaction?: Transaction } = {}
) => {
  const normalized = {
    ...payload,
    geo_point: payload.geo_point ?? null,
    value_proposition: payload.value_proposition ?? null,
  };

  const existing = await ResaleListingDetails.findOne({
    where: { listing_id: normalized.listing_id },
    transaction: opts.transaction,
  });

  if (existing) {
    await existing.update(normalized, { transaction: opts.transaction });
    return existing;
  }

  return ResaleListingDetails.create(normalized, {
    transaction: opts.transaction,
  });
};
