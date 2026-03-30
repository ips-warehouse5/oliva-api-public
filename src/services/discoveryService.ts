import { createError } from "@/helpers/common";
import { findOneProfile } from "@/repositories/ProfileRepository";
import { createEventRecord } from "@/repositories/eventsRepository";

import {
  findInventoryByFilters,
  findInventoryById,
  findTopInventory,
  findTopListingsDirect,
} from "@/repositories/inventoryRepository";
import { findTopPopularity } from "@/repositories/popularityRepository";
import { findRecommendationHistory } from "@/repositories/recommendationFeedRepository";
import { getPropertiesWithPagination } from "@/repositories/ListingRepository";


export const getAllProperties = async (page: number = 1, limit: number = 10, search: string = '', sortBy: string = '', sortOrder: string = '', transaction?: any) => {
  try {

    const result = await getPropertiesWithPagination(page, limit, transaction);
    const { rows: listings, count } = result;

    const totalPages = Math.ceil(count / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      listings,
      pagination: {
        current_page: page,
        per_page: limit,
        total_items: count,
        total_pages: totalPages,
        has_next_page: hasNextPage,
        has_prev_page: hasPrevPage
      }
    };
  } catch (err) {
    console.log("getAllProperties error", err);
    throw createError(
      "Failed to fetch all listings",
      "TOP3_FETCH_FAILED",
      500
    );
  }
};

export const getTopThreeProperties = async (transaction?: any) => {
  try {
    const page = 1;
    const limit = 3;
    const listings = await getPropertiesWithPagination(page, limit, transaction);
    return {
      listings: listings.rows,

    };
  } catch (err) {
    console.log("getTopThreeProperties error", err);
    throw createError(
      "Failed to fetch top3 listings",
      "TOP3_FETCH_FAILED",
      500
    );
  }
};

const mapListing = (listing: any) => {
  // Handle both direct Listing model and nested listing from Inventory/Popularity
  const rawData = listing.toJSON ? listing.toJSON() : listing;
  const listingData = rawData.listing || rawData;

  // Extract financials
  const financials = listingData.financials ? {
    NOI: listingData.financials.NOI,
    net_yield_pct: listingData.financials.net_yield_pct,
    gross_yield_pct: listingData.financials.gross_yield_pct,
    ROI_pct: listingData.financials.ROI_pct,
    cash_flow: listingData.financials.cash_flow
  } : null;

  // Extract property details based on type
  let propertyDetails = null;

  if (listingData.type === "OFF_PLAN" && listingData.offplanProject) {
    const project = listingData.offplanProject;
    const timeline = listingData.timeline;
    const areaSqm = parseFloat(project.area_sqm) || 0;
    const areaSqft = areaSqm * 10.7639; // Convert sqm to sqft
    const price = parseFloat(project.price) || 0;
    const pricePerSqft = areaSqft > 0 ? Math.round(price / areaSqft) : 0;
    const pricePerSqm = areaSqm > 0 ? Math.round(price / areaSqm) : 0;

    // Extract timeline information and calculate handover quarter
    let handoverQuarter = null;
    if (timeline && timeline.delivery_date) {
      const deliveryDate = new Date(timeline.delivery_date);
      const quarter = Math.ceil((deliveryDate.getMonth() + 1) / 3);
      handoverQuarter = `Q${quarter} ${deliveryDate.getFullYear()}`;
    }

    propertyDetails = {
      type: "OFF_PLAN",
      country: project.countryDetails?.name || null,
      city: project.cityDetails?.name || null,
      district: project.district,
      area_sqm: project.area_sqm,
      bedrooms: project.bedrooms,
      total_rooms: project.total_rooms,
      price: project.price,
      price_currency: project.price_currency,
      geo_point: project.geo_point,
      developer_name: project.developer_name,
      project_name: project.project_name,
      area_sqft: Math.round(areaSqft * 100) / 100,
      price_per_sqft: pricePerSqft,
      price_per_sqm: pricePerSqm,
      announce_date: timeline ? timeline.announce_date : null,
      sales_date: timeline ? timeline.sales_date : null,
      delivery_date: timeline ? timeline.delivery_date : null,
      handover_quarter: handoverQuarter
    };
  } else if (listingData.type === "RESALE" && listingData.resaleDetails) {
    const resale = listingData.resaleDetails;
    const areaSqm = parseFloat(resale.area_sqm) || 0;
    const areaSqft = areaSqm * 10.7639; // Convert sqm to sqft
    const price = parseFloat(resale.price) || 0;
    const pricePerSqft = areaSqft > 0 ? Math.round(price / areaSqft) : 0;
    const pricePerSqm = areaSqm > 0 ? Math.round(price / areaSqm) : 0;

    propertyDetails = {
      type: "RESALE",
      country: resale.countryDetails?.name || null,
      city: resale.cityDetails?.name || null,
      district: resale.district,
      area_sqm: resale.area_sqm,
      bedrooms: resale.bedrooms,
      total_rooms: resale.total_rooms,
      price: resale.price,
      price_currency: resale.price_currency,
      geo_point: resale.geo_point,
      area_sqft: Math.round(areaSqft * 100) / 100,
      price_per_sqft: pricePerSqft,
      price_per_sqm: pricePerSqm
    };
  }

  return {
    id: listingData.id,
    name: listingData.name,
    status: listingData.status,
    type: listingData.type,
    currency: listingData.currency,
    locales_enabled: listingData.locales_enabled,
    created_at: listingData.created_at,
    updated_at: listingData.updated_at,
    financials,
    property_details: propertyDetails
  };
};

export const getTop3 = async (
  userId: string,
  locale: string,
  transaction?: any
) => {
  try {
    const profile = await findOneProfile({
      where: { user_id: userId },
      transaction,
    });

    let listings = profile
      ? await findTopInventory(3, { transaction })
      : await findTopPopularity(3, { transaction });

    // Fallback: if Inventory/Popularity tables are empty, get from Listings directly
    if (listings.length === 0) {
      console.log("⚠️ No listings in Inventory/Popularity, falling back to Listings table");
      listings = await findTopListingsDirect(3, { transaction });
    }
    return listings.map(mapListing);
  } catch (err) {
    console.log("getTop3 error", err);
    throw createError(
      "Failed to fetch top3 listings",
      "TOP3_FETCH_FAILED",
      500
    );
  }
};

export const getAffordability = async (
  userId: string,
  filters: any,
  transaction?: any
) => {
  try {
    const listings = await findInventoryByFilters(filters, { transaction });
    return listings.map(mapListing);
  } catch (err) {
    throw createError(
      "Failed to fetch affordability listings",
      "AFFORDABILITY_FETCH_FAILED",
      500
    );
  }
};

export const searchListings = async (filters: any, transaction?: any) => {
  try {
    const listings = await findInventoryByFilters(filters, { transaction });
    return listings.map(mapListing);
  } catch (err) {
    throw createError(
      "Failed to search listings",
      "LISTINGS_SEARCH_FAILED",
      500
    );
  }
};

export const getReasons = async (
  listingId: string,
  userId: string,
  transaction?: any
) => {
  try {
    const profile = await findOneProfile({
      where: { user_id: userId },
      transaction,
    });
    const listing = await findInventoryById(listingId, { transaction });

    if (!listing)
      throw createError("Listing not found", "LISTING_NOT_FOUND", 404);

    const reasons: string[] = [];

    if (profile) {
      if (
        listing.price >= (profile.budget_min || 0) &&
        listing.price <= (profile.budget_max || Number.MAX_SAFE_INTEGER)
      ) {
        reasons.push(
          `Within your budget ${profile.budget_min}-${profile.budget_max}`
        );
      }

      if (profile.cities?.includes(listing.market)) {
        reasons.push(`Matches your city interest: ${listing.market}`);
      }

      if (profile.goal && profile.horizon) {
        reasons.push(
          `${listing.yield_min}% net yield aligns with your ${profile.horizon} ${profile.goal} goal`
        );
      }
    } else {
      reasons.push("Popular listing in your market");
    }

    return { listing_id: listing.id, reasons };
  } catch (err) {
    throw createError("Failed to fetch reasons", "REASONS_FETCH_FAILED", 500);
  }
};

export const createEvent = async (
  userId: string,
  eventData: any,
  transaction?: any
) => createEventRecord({ user_id: userId, ...eventData }, { transaction });

export const getHistory = async (
  userId: string,
  limit = 20,
  transaction?: any
) => findRecommendationHistory(userId, limit, { transaction });
