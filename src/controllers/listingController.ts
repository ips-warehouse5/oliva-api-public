import { Request, Response } from "express";
import { db } from "@/models";
import generalResponse from "@/helpers/generalResponse";
import {
  getCalculatorSessionTemplate,
  getListingById,
  getListingClosing,
  getListingFees,
  getListingFinancials,
  getListingLabels,
  getListingMedia,
  getListingSeo,
  commitFinancials,
  createCalculatorSession,
  commitCalculatorSessionToFinancials,
  getFundamentals,
  getListingRelationsDetails,
  getListingFinancialsDetails,
  getListingBySlug,
  getSimilarProperties,
  getAllListings
} from "@/services/listingService";
import {
  addCalculatedFields,
  formatDisplayValues,
  formatFinancialDisplayValues
} from "@/utils/propertyCalculations";
import { buildFinancialsFromInputs } from "@/services/financeCalculations";

export const getAllListingsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const listings = await getAllListings(tx);
    await tx.commit();
    return generalResponse(res, listings, "Listings fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getAllListings error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
}


export const getSimilarPropertiesController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const similarProperties = await getSimilarProperties(id, tx);
    await tx.commit();
    return generalResponse(res, similarProperties, similarProperties.message, "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getSimilarProperties error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
}

export const getListingBySlugController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { slug } = req.query;
    if (!slug) {
      return generalResponse(res, null, "Slug is required", "error", 200);
    }
    const listing = await getListingBySlug(slug as string, tx);
    await tx.commit();
    return generalResponse(res, listing, "Listing fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getListing error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
}

export const getFinancialsDetailsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const financialsDetails = await getListingFinancialsDetails(id, tx);
    await tx.commit();
    return generalResponse(res, financialsDetails, "Financials fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getFinancialsDetails error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getRelationsDetailsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const relationsDetails = await getListingRelationsDetails(id, tx);
    await tx.commit();
    return generalResponse(res, relationsDetails, "Relations fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getRelationsDetails error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getFundamentalsDetails = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;


    const fundamentals = await getFundamentals(id, tx);
    await tx.commit();
    return generalResponse(res, fundamentals, "Listing fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getListing error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getListing = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    let listing = await getListingById(id, tx);

    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Listing not found", "error", 200);
    }

    listing = listing.toJSON();
    const fundamentals = await getFundamentals(id, tx);
    const relationsDetails = await getListingRelationsDetails(id, tx);
    const financialsDetails = await getListingFinancialsDetails(id, tx);
    const seo = await getListingSeo(id, tx);

    if (fundamentals) {
      listing.fundamentals = fundamentals.listing;
    } else {
      listing.fundamentals = null;
    }

    if (relationsDetails) {
      listing.relations = relationsDetails.listing;
    } else {
      listing.relations = null;
    }
    if (financialsDetails) {
      listing.financials = financialsDetails;
    } else {
      listing.financials = null;
    }
    if (seo) {
      listing.seo = seo.listing;
    } else {
      listing.seo = null;
    }
    await tx.commit();
    return generalResponse(res, listing, "Listing fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getListing error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getMedia = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const media = await getListingMedia(id, tx);
    await tx.commit();
    return generalResponse(res, media, "Listing media fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getMedia error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getFinancials = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const financials = await getListingFinancials(id, tx);
    await tx.commit();
    if (!financials)
      return generalResponse(res, null, "Financials not found", "error", 200);
    return generalResponse(
      res,
      financials,
      "Financials fetched",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("getFinancials error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getFees = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const fees = await getListingFees(id, tx);
    await tx.commit();
    if (!fees)
      return generalResponse(res, null, "Fees not found", "error", 200);
    return generalResponse(res, fees, "Fees fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getFees error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getClosing = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const closing = await getListingClosing(id, tx);
    await tx.commit();
    if (!closing)
      return generalResponse(
        res,
        null,
        "Closing details not found",
        "error",
        404
      );
    return generalResponse(
      res,
      closing,
      "Closing details fetched",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("getClosing error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getSeo = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const seo = await getListingSeo(id, tx);
    await tx.commit();
    if (!seo)
      return generalResponse(res, null, "SEO metadata not found", "error", 200);
    return generalResponse(res, seo, "SEO metadata fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getSeo error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getLabels = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const labels = await getListingLabels(id, tx);
    await tx.commit();
    return generalResponse(res, labels, "Labels computed", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getLabels error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getCalculator = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const templateOrSession = await getCalculatorSessionTemplate(id, tx);
    await tx.commit();
    if (!templateOrSession)
      return generalResponse(res, null, "Listing not found", "error", 404);
    return generalResponse(
      res,
      templateOrSession,
      "Calculator data fetched",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("getCalculator error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getCalculatorForListing = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const payload = req.body;
    const record = await commitFinancials(id, payload, tx);
    await tx.commit();
    return generalResponse(res, record, "Financials committed", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("commitFinancials error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const createCalculatorSessionController = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id || null;
    const session = await createCalculatorSession(id, req.body, userId, tx);
    await tx.commit();
    return generalResponse(
      res,
      session,
      "Calculator session created",
      "success",
      201
    );
  } catch (err: any) {
    await tx.rollback();
    console.error("createCalculatorSession error", err);
    return generalResponse(
      res,
      null,
      err.message || "Failed to create session",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const commitCalculatorSessionController = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id: listingId, sessionId } = req.params as any;
    const userId = (req as any).user?.id;
    const record = await commitCalculatorSessionToFinancials(
      listingId,
      sessionId,
      userId,
      tx
    );
    await tx.commit();
    return generalResponse(res, record, "Financials committed", "success", 201);
  } catch (err: any) {
    await tx.rollback();
    console.error("commitCalculatorSession error", err);
    return generalResponse(
      res,
      null,
      err.message || "Failed to commit",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const previewCalculator = async (req: Request, res: Response) => {
  try {
    const inputs = req.body.input_json ?? req.body;
    const payload = buildFinancialsFromInputs(inputs, "v1-preview");
    return generalResponse(res, payload, "Preview calculation", "success", 200);
  } catch (err: any) {
    return generalResponse(
      res,
      null,
      err.message || "Failed to commit",
      err.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getPropertyCard = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;

    // Get basic listing data
    const listing = await getListingById(id, tx);
    if (!listing) {
      await tx.rollback();
      return generalResponse(res, null, "Listing not found", "error", 200);
    }

    // Get financial data
    const financials = await getListingFinancials(id, tx);

    // Get fees data
    const fees = await getListingFees(id, tx);

    let propertyCardData: any = {
      id: listing.get("id"),
      name: listing.get("name"),
      type: listing.get("type"),
      currency: listing.get("currency"),
      status: listing.get("status"),
      annual_net_income: listing.get("annual_net_income"),
      annual_net_yield: listing.get("annual_net_yield"),
      asking_price: listing.get("asking_price"),
      price_per_sqft: listing.get("price_per_sqft"),
      financials: financials ? {
        NOI: financials.get("NOI"),
        net_yield_pct: financials.get("net_yield_pct"),
        gross_yield_pct: financials.get("gross_yield_pct"),
        ROI_pct: financials.get("ROI_pct"),
        cash_flow: financials.get("cash_flow")
      } : null,
      fees: fees ? {
        title_fee: fees.get("title_fee"),
        valuation_fee: fees.get("valuation_fee"),
        mortgage_fee: fees.get("mortgage_fee"),
        brokerage_fee: fees.get("brokerage_fee"),
        service_charge: fees.get("service_charge"),
        maintenance_fee: fees.get("maintenance_fee"),
        sinking_fund: fees.get("sinking_fund"),
        insurance: fees.get("insurance"),
        VAT: fees.get("VAT"),
        corporate_tax: fees.get("corporate_tax"),
        exit_fee: fees.get("exit_fee"),
        capital_gains_tax: fees.get("capital_gains_tax")
      } : null
    };

    // Get type-specific data with unified standardized structure
    // let property_details: any = null;
    // let timelineData: any = null;
    // let offplanUnitsData: any = null;

    // if (listing.get("type") === "OFF_PLAN") {
    //   // Get off-plan project details
    //   const { OffPlanProjectDetails, OffPlanTimeline, OffPlanUnits } = db;

    //   // Get project details (without timeline fields)
    //   const project = await OffPlanProjectDetails.findOne({
    //     where: { listing_id: id },
    //     attributes: [
    //       "developer_name",
    //       "project_name",
    //       "country",
    //       "city",
    //       "district",
    //       "area_sqm",
    //       "bedrooms",
    //       "total_rooms",
    //       "price",
    //       "price_currency",
    //       "geo_point"
    //     ],
    //     include: [
    //       {
    //         model: db.Country,
    //         as: "countryDetails",
    //         attributes: ["name"],
    //         required: false
    //       },
    //       {
    //         model: db.City,
    //         as: "cityDetails",
    //         attributes: ["name"],
    //         required: false
    //       }
    //     ],
    //     transaction: tx
    //   });

    //   // Get timeline details separately
    //   const timeline = await OffPlanTimeline.findOne({
    //     where: { listing_id: id },
    //     attributes: [
    //       "announce_date",
    //       "sales_date",
    //       "delivery_date"
    //     ],
    //     transaction: tx
    //   });

    //   if (timeline) {
    //     const deliveryDate = timeline.get("delivery_date");
    //     const handoverQuarter = deliveryDate
    //       ? `Q${Math.ceil((new Date(deliveryDate).getMonth() + 1) / 3)} ${new Date(deliveryDate).getFullYear()}`
    //       : null;

    //     timelineData = {
    //       announce_date: timeline.get("announce_date"),
    //       sales_date: timeline.get("sales_date"),
    //       delivery_date: deliveryDate,
    //       handover_quarter: handoverQuarter
    //     };
    //   }

    //   const units = await OffPlanUnits.findAll({
    //     where: { listing_id: id },
    //     attributes: [
    //       "id",
    //       "unit_code",
    //       "name",
    //       "unit_type",
    //       "subtype",
    //       "floor",
    //       "net_area_sqm",
    //       "gross_area_sqm",
    //       "price",
    //       "currency",
    //       "availability_status",
    //       "bedrooms",
    //       "bathrooms",
    //       "layout",
    //       "features",
    //       "images",
    //       "floorplan_url",
    //       "brochure_url"
    //     ],
    //     transaction: tx
    //   });

    //   offplanUnitsData = units.map((unit: any) => ({
    //     id: unit.get("id"),
    //     unit_code: unit.get("unit_code"),
    //     name: unit.get("name"),
    //     unit_type: unit.get("unit_type"),
    //     subtype: unit.get("subtype"),
    //     floor: unit.get("floor"),
    //     net_area_sqm: unit.get("net_area_sqm"),
    //     gross_area_sqm: unit.get("gross_area_sqm"),
    //     price: unit.get("price"),
    //     currency: unit.get("currency"),
    //     availability_status: unit.get("availability_status"),
    //     bedrooms: unit.get("bedrooms"),
    //     bathrooms: unit.get("bathrooms"),
    //     layout: unit.get("layout"),
    //     features: unit.get("features"),
    //     images: unit.get("images"),
    //     floorplan_url: unit.get("floorplan_url"),
    //     brochure_url: unit.get("brochure_url"),
    //   }));

    //   if (project) {
    //     property_details = {
    //       type: "OFF_PLAN",
    //       country: project.countryDetails?.name || null,
    //       city: project.cityDetails?.name || null,
    //       district: project.get("district"),
    //       area_sqm: project.get("area_sqm"),
    //       bedrooms: project.get("bedrooms"),
    //       total_rooms: project.get("total_rooms"),
    //       price: project.get("price"),
    //       price_currency: project.get("price_currency"),
    //       geo_point: project.get("geo_point"),
    //       // OffPlan specific fields
    //       developer_name: project.get("developer_name"),
    //       project_name: project.get("project_name"),
    //     };
    //   }

    // } else if (listing.get("type") === "RESALE") {
    //   // Get resale details
    //   const { ResaleListingDetails } = db;
    //   const details = await ResaleListingDetails.findOne({
    //     where: { listing_id: id },
    //     attributes: [
    //       "country",
    //       "city",
    //       "district",
    //       "area_sqm",
    //       "bedrooms",
    //       "total_rooms",
    //       "price",
    //       "price_currency",
    //       "geo_point"
    //     ],
    //     include: [
    //       {
    //         model: db.Country,
    //         as: "countryDetails",
    //         attributes: ["name"],
    //         required: false
    //       },
    //       {
    //         model: db.City,
    //         as: "cityDetails",
    //         attributes: ["name"],
    //         required: false
    //       }
    //     ],
    //     transaction: tx
    //   });

    //   if (details) {
    //     property_details = {
    //       type: "RESALE",
    //       country: details.countryDetails?.name || null,
    //       city: details.cityDetails?.name || null,
    //       district: details.get("district"),
    //       area_sqm: details.get("area_sqm"),
    //       bedrooms: details.get("bedrooms"),
    //       total_rooms: details.get("total_rooms"),
    //       price: details.get("price"),
    //       price_currency: details.get("price_currency"),
    //       geo_point: details.get("geo_point")
    //       // No extra fields for resale
    //     };
    //   }
    // }

    // propertyCardData.property_details = property_details;
    // propertyCardData.timeline = timelineData || [];
    // propertyCardData.offplan_units = offplanUnitsData || [];

    // // Add calculated fields to property details
    // if (property_details) {
    //   propertyCardData.property_details = addCalculatedFields(property_details);
    // }

    // Get media data
    const media = await getListingMedia(id, tx);
    propertyCardData.media = {
      photos: media?.photos || [],
      video_links: media?.video_links || [],
      hero_image: media?.photos?.[0] || null,
      total_images: media?.photos?.length || 0
    };

    await tx.commit();
    return generalResponse(
      res,
      propertyCardData,
      "Property card data fetched",
      "success",
      200
    );

  } catch (error: any) {
    await tx.rollback();
    console.error("getPropertyCard error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      error.statusCode || 500
    );
  }
};
