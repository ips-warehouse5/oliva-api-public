import { Transaction } from "sequelize";
import { createError } from "@/helpers/common";
import { upsertTimelineByListingId } from "@/repositories/OffPlanTimelineRepository";
import { upsertProjectDetailsByListingId } from "@/repositories/OffPlanProjectDetailsRepository";
import {
  bulkCreateOffPlanPaymentPlan,
  deleteOffPlanPaymentPlan,
} from "@/repositories/OffPlanPaymentPlanRepository";
import { upsertListingLabels } from "@/repositories/ListingLabelsRepository";
import { upsertListingSEO } from "@/repositories/ListingSEORepository";
import { upsertListingMedia } from "@/repositories/ListingMediaRepository";

export const updateTimeline = async (
  listing_id: string,
  timeline: {
    announce_date?: string;
    sales_date?: string;
    delivery_date?: string;
  },
  transaction: Transaction
) => {
  return upsertTimelineByListingId(
    { listing_id, ...timeline },
    { transaction }
  );
};

export const updateProjectDetails = async (
  listing_id: string,
  details: {
    developer_name?: string;
    developer_logo?: string;
    project_name?: string;
    description?: string;
    value_proposition?: string[];
    geo_point?: any;
    // Standardized property fields
    country?: string;
    city?: string;
    district?: string;
    area_sqm?: number;
    bedrooms?: number;
    total_rooms?: number;
    price?: number;
    price_currency?: string;
  },
  transaction: Transaction
) => {
  return upsertProjectDetailsByListingId(
    { listing_id, ...details },
    { transaction }
  );
};

export const updatePaymentPlan = async (
  listing_id: string,
  plans: {
    plan_option?: string;
    milestones?: { title: string }[];
    percentages?: number[];
    dates?: string[];
  }[],
  transaction: Transaction
) => {
  await deleteOffPlanPaymentPlan({ where: { listing_id }, transaction });
  const payload = plans.map((p) => ({ listing_id, ...p }));
  return bulkCreateOffPlanPaymentPlan(payload, { transaction });
};

export const overrideOffPlanLabels = async (
  listing_id: string,
  labels: string[],
  transaction: Transaction
) => {
  return upsertListingLabels({ listing_id, labels }, { transaction });
};

export const updateOffPlanSeo = async (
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

export const updateOffPlanMedia = async (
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
