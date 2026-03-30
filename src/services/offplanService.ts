import {
  findProjectByListingId,
  findTimelineByListingId,
  findUnitsByListingId,
  findPaymentPlanByListingId,
  findDescriptionByListingId,
  createUnits,
  findUnitByIds,
} from "@/repositories/OffplanRepository";
import { Transaction } from "sequelize";

export const getProject = async (listingId: string, tx?: Transaction) => {
  return findProjectByListingId(listingId, { transaction: tx });
};
export const getTimeline = async (listingId: string, tx?: Transaction) => {
  return findTimelineByListingId(listingId, { transaction: tx });
};
export const getUnits = async (listingId: string, tx?: Transaction) => {
  return findUnitsByListingId(listingId, { transaction: tx });
};
export const getPaymentPlans = async (listingId: string, tx?: Transaction) => {
  return findPaymentPlanByListingId(listingId, { transaction: tx });
};
export const getDescription = async (listingId: string, tx?: Transaction) => {
  return findDescriptionByListingId(listingId, { transaction: tx });
};

export const createUnitsForProject = async (
  listingId: string,
  units: any[],
  tx?: Transaction
) => {
  return createUnits(listingId, units, { transaction: tx });
};

export const getUnitById = async (
  listingId: string,
  unitId: string,
  tx?: Transaction
) => {
  const unit = await findUnitByIds(listingId, unitId, { transaction: tx });
  if (!unit) return null;
  return unit;
};
