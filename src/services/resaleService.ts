import {
  findAddressByListingId,
  findDescriptionByListingId,
  findSpecsByListingId,
} from "@/repositories/ResaleRepository";
import { Transaction } from "sequelize";

export const getAddress = async (listingId: string, tx?: Transaction) => {
  return findAddressByListingId(listingId, { transaction: tx });
};

export const getSpecs = (listingId: string, tx?: Transaction) => {
  return findSpecsByListingId(listingId, { transaction: tx });
};

export const getDescription = (listingId: string, tx?: Transaction) => {
  return findDescriptionByListingId(listingId, { transaction: tx });
};
