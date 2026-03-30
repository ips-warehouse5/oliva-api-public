import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  getTop3,
  getAffordability,
  searchListings,
  getReasons,
  createEvent,
  getHistory,
  getTopThreeProperties,
  getAllProperties
} from "@/services/discoveryService";
import { getPropertyCount } from "@/services/listingService";

export const getAllPropertiesController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
    const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
    const search = (req.query.search || req.query['search ']) as string;
    const sortBy = (req.query.sortBy || req.query['sortBy ']) as string;
    const sortOrder = (req.query.sortOrder || req.query['sortOrder ']) as string;

    const top3 = await getAllProperties(page, limit, search, sortBy, sortOrder, transaction);
    await transaction.commit();
    return generalResponse(
      res,
      top3,
      "Top-3 listings fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getTop3Controller:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch Top-3 listings",
      "error",
      error.statusCode || 500
    );
  }

}

export const getTopThreePropertiesController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const top3 = await getTopThreeProperties(transaction);
    const propertyCount = await getPropertyCount();
    await transaction.commit();
    const result = {
      ...top3,
      property_count: propertyCount
    }
    return generalResponse(
      res,
      result,
      "Top-3 listings fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getTop3Controller:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch Top-3 listings",
      "error",
      error.statusCode || 500
    );
  }
}


/**
 * GET /discovery/top3?locale=xx
 * Returns exactly 3 listings based on personalization and novelty rules.
 */
export const getTop3Controller = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const locale = (req.query.locale as string) || "en";
    const userId = (req.user as any)?.id || null; // null for guest users

    const top3 = await getTop3(userId, locale, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      top3,
      "Top-3 listings fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getTop3Controller:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch Top-3 listings",
      "error",
      error.statusCode || 500
    );
  }
};

/**
 * POST /discovery/affordability?locale=xx
 * Body: { budget_min, budget_max, monthly_limit, ltv_cap, markets }
 */
export const getAffordabilityController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const locale = (req.query.locale as string) || "en";
    const filters = req.body;

    const listings = await getAffordability(userId, filters, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      listings,
      "Affordability listings fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getAffordabilityController:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch affordability listings",
      "error",
      error.statusCode || 500
    );
  }
};

/**
 * GET /listings/search?locale=xx&market=…&price_min=…&price_max=…&yield_min=…&typology=…&q=…
 */
export const searchListingsController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const filters = req.query;

    const listings = await searchListings(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      listings,
      "Search results fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in searchListingsController:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch search results",
      "error",
      error.statusCode || 500
    );
  }
};

/**
 * GET /discovery/reasons/:listingId?locale=xx
 * Returns human-readable explanation for why a listing was recommended.
 */
export const getReasonsController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { listingId } = req.params;
    const locale = (req.query.locale as string) || "en";

    const reasons = await getReasons(userId, listingId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      reasons,
      "Listing reasons fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getReasonsController:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch listing reasons",
      "error",
      error.statusCode || 500
    );
  }
};

/**
 * POST /discovery/events
 * Body: { type: "viewed|shortlisted|dismissed|clicked_contact", listing_id }
 */
export const createEventController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { type, listing_id } = req.body;

    await createEvent(userId, { type, listing_id }, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      null,
      "Event logged successfully",
      "success",
      201
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in createEventController:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to log event",
      "error",
      error.statusCode || 500
    );
  }
};

/**
 * GET /discovery/history?limit=20
 * Returns last recommendations served to enforce novelty and for debug.
 */
export const getHistoryController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const limit = Number(req.query.limit) || 20;

    const history = await getHistory(userId, limit, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      history,
      "Discovery history fetched successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getHistoryController:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to fetch discovery history",
      "error",
      error.statusCode || 500
    );
  }
};
