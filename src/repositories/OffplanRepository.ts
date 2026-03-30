import { db } from "@/models";
import { Transaction } from "sequelize";
const {
  OffPlanProjectDetails,
  OffPlanTimeline,
  OffPlanUnits,
  OffPlanPaymentPlan,
} = db;

export const findProjectByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanProjectDetails.findOne({
    where: { listing_id: listingId },
    attributes: ["developer_name", "developer_logo", "project_name"],
    transaction: opts.transaction,
  });
};

export const findTimelineByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanTimeline.findOne({
    where: { listing_id: listingId },
    attributes: ["announce_date", "sales_date", "delivery_date"],
    transaction: opts.transaction,
  });
};

export const findUnitsByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanUnits.findAll({
    where: { listing_id: listingId },
    attributes: [
      "unit_type",
      "subtype",
      "layout",
      "gross_area_sqm",
      "net_area_sqm",
      "price",
    ],
    transaction: opts.transaction,
  });
};

export const findPaymentPlanByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanPaymentPlan.findAll({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

export const findDescriptionByListingId = async (
  listingId: string,
  opts: { transaction?: Transaction } = {}
) => {
  return OffPlanProjectDetails.findOne({
    where: { listing_id: listingId },
    attributes: ["description", "value_proposition"],
    transaction: opts.transaction,
  });
};

export const createUnits = async (
  listingId: string,
  units: any[],
  opts: { transaction?: Transaction } = {}
) => {
  const payload = units.map((u) => ({ ...u, listing_id: listingId }));
  return OffPlanUnits.bulkCreate(payload, {
    returning: true,
    transaction: opts.transaction,
    ignoreDuplicates: true,
  });
};

export const findUnitByIds = (
  listingId: string,
  unitId: string,
  opts: { transaction?: Transaction } = {}
) => {
  const isUuid = /^[0-9a-fA-F-]{36}$/.test(unitId);
  const where: any = { listing_id: listingId };
  if (isUuid) where.id = unitId;
  else where.unit_code = unitId;

  return OffPlanUnits.findOne({
    where,
    transaction: opts.transaction,
  });
};
