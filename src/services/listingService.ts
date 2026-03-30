import { Transaction, WhereOptions, literal } from "sequelize";
import { db } from "@/models";
import {
  findById,
  findByIdWithAttributes,
  findMediaByListingId,
  findLatestFinancials,
  findFees,
  findClosing,
  findLatestCalculatorSession,
  findSeo,
  createListingFinancials,
  findCalculatorSessionById,
  createFinancials,
  upsertLabels,
  createCalculatorSessionForPayload,
  updateSessionCommitted,
  getAlllistings
} from "@/repositories/ListingRepository";
import { buildFinancialsFromInputs } from "./financeCalculations";
import { findOneListingMedia } from "@/repositories/ListingMediaRepository";
const {
  Listing,
  Area,
  Developer,
  Promotion,
  ListingSEO,
  ListingAddress,
  ListingMedia,
  Agent,
  AreaMetric,
  AreaFacility,
  Files
} = db;
import { createError } from "@/helpers/common";
import { findOneListingFinancials } from "@/repositories/ListingFinancialsRepository";
import { findOneListingFees } from "@/repositories/ListingFeesRepository";
import { Op } from "sequelize";
import { getPublicS3Url } from "@/utils/s3-utils";
const MAX_DISTANCE_METERS = 5;


export const getAllListings = async (transaction?: Transaction) => {
  try {
    const result = await getAlllistings()
    return result;
  } catch (error) {
    console.error("Error in getAllListings:", error);
    throw error;
  }
}

export const getPropertyCount = async () => {
  try {
    const properties = await Listing.count({
      where: { status: "published" },
    });
    return properties;
  } catch (error) {
    console.error("Error in getPropertyCount:", error);
    throw error;
  }
}


export const getSimilarProperties = async (id: string, transaction?: Transaction) => {
  try {

    const property = await Listing.findOne({
      where: { id, status: "published" },
      include: [{ model: ListingAddress, as: "address" }],
    });

    if (!property) throw new Error("Property not found");

    const { beds, type, built_up_area } = property;
    const address = property.address;

    if (!address?.latitude || !address?.longitude) {
      throw new Error("Property address does not have latitude/longitude");
    }

    const lat = address.latitude;
    const lng = address.longitude;

    const whereConditions: WhereOptions<any> = {
      id: { [Op.ne]: id },
      status: "published",
      [Op.or]: [
        beds !== null && beds !== undefined ? { beds } : null,
        type ? { type } : null,
        built_up_area
          ? {
            built_up_area: {
              [Op.between]: [built_up_area * 0.9, built_up_area * 50],
            },
          }
          : null,
      ].filter(Boolean),
    };

    const distanceLiteral = `(6371 * acos(
  LEAST(
    1,
    GREATEST(
      -1,
      cos(radians(${lat}))
      * cos(radians("address"."latitude"))
      * cos(radians("address"."longitude") - radians(${lng}))
      + sin(radians(${lat})) * sin(radians("address"."latitude"))
    )
  )
))`;

    const MAX_DISTANCE_KM = 0.05; // 50 meters = 0.05 km


    const similarListings = await Listing.findAll({
      where: {
        ...whereConditions,
        [Op.or]: literal(`${distanceLiteral} <= ${MAX_DISTANCE_KM}`),
      },
      include: [
        {
          model: ListingAddress,
          as: "address",
          required: true,
        },
        {
          model: ListingMedia,
          as: "media",
          required: false,
        },
        {
          model: ListingSEO,
          as: "seo",
        },
        {
          model: Agent,
          as: "agent",
        },
      ],
      order: [[literal(distanceLiteral), "ASC"]],
      limit: 3,
    });

    return {
      listings: similarListings,
      message: similarListings.length
        ? "Similar properties found"
        : "No similar properties found",
    };


  } catch (error) {
    console.error("Error in getSimilarProperties service:", error);
    throw error;
  }
}

export const getListingBySlug = async (slug: string, transaction?: Transaction) => {

  const getSeoDetails = await ListingSEO.findOne({
    where: { slug },
  });

  if (!getSeoDetails) {
    return { message: "Listing not found" };
  }


  let listing = await getListingById(getSeoDetails.listing_id, transaction);

  if (!listing) {
    return { message: "Listing not found" };
  }

  if (listing.status !== "published") {
    return { message: "Listing not found" };
  }

  listing = listing.toJSON();
  const fundamentals = await getFundamentals(getSeoDetails.listing_id, transaction);
  const relationsDetails = await getListingRelationsDetails(getSeoDetails.listing_id, transaction);
  const financialsDetails = await getListingFinancialsDetails(getSeoDetails.listing_id, transaction);
  const seo = getSeoDetails;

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
    listing.seo = getSeoDetails;
  } else {
    listing.seo = null;
  }
  return listing;
}


export const getListingFinancialsDetails = async (listing_id: string, transaction?: Transaction) => {
  try {
    const financials = await findOneListingFinancials({
      where: { listing_id },
      attributes: [
        "annual_net_income",
        "net_yield_pct",
        "NOI",
        "cash_on_cash",
        "dscr",
        "break_even_rent",
        "irr_5yr",
        "equity_multiple",
        "total_cash_day_one",
        "total_cost_including_interest",
      ],
    });

    const fees = await findOneListingFees({
      where: { listing_id },
      attributes: [
        "VAT",
        "service_charge",
        "property_management_fee",
        "repairs_unkeep_reserve",
        "sinking_fund_reserve",
        "landlord_insurance",
        "vacation_period_utilities",
        "corporate_tax",

        "land_department_transfer_fee",
        "brokerage_intermediation_fee",
        "capital_gains_tax",
        "morgage_relesase_fee",

        "land_department_title_fee",
        "property_valuation_fee",
        "mortgage_pre_approval_fee",
        "mortgage_processing_fee",
        "mortgage_registration_fee",
        "oliva_intermediation_fee",
      ],
    });

    if (!financials && !fees) {
      return null;
    }

    return {
      listing_id,
      financial_indicators: financials
        ? financials.get({ plain: true })
        : null,

      fees_break_down: fees
        ? {
          maintenance_fees: {
            vat: fees.VAT,
            service_charge: fees.service_charge,
            property_management_fee: fees.property_management_fee,
            repairs_unkeep_reserve: fees.repairs_unkeep_reserve,
            sinking_fund_reserve: fees.sinking_fund_reserve,
            landlord_insurance: fees.landlord_insurance,
            vacation_period_utilities: fees.vacation_period_utilities,
            corporate_tax: fees.corporate_tax,
          },
          exit_fees: {
            land_department_transfer_fee: fees.land_department_transfer_fee,
            brokerage_intermediation_fee: fees.brokerage_intermediation_fee,
            capital_gains_tax: fees.capital_gains_tax,
            morgage_relesase_fee: fees.morgage_relesase_fee,
          },
          acquisition_fees: {
            land_department_title_fee: fees.land_department_title_fee,
            property_valuation_fee: fees.property_valuation_fee,
            mortgage_pre_approval_fee: fees.mortgage_pre_approval_fee,
            mortgage_processing_fee: fees.mortgage_processing_fee,
            mortgage_registration_fee: fees.mortgage_registration_fee,
            oliva_intermediation_fee: fees.oliva_intermediation_fee,
          },
        }
        : null,

      message: "Listing financial details fetched successfully.",
    };
  } catch (error) {
    console.error("Error in getListingFinancials service:", error);
    throw error;
  }
};


export const getListingRelationsDetails = async (id: string, transaction?: Transaction) => {

  try {
    const listing = await Listing.findOne({
      where: { id },
      attributes: [
        "id",
        "area_id",
        "developer_id",
        "promotion_id",
        "built_up_area",
        "beds",
      ],
      include: [
        {
          model: Area,
          as: "area",
          include: [
            {
              model: AreaMetric,
              as: "metrics",
            },
            {
              model: AreaFacility,
              as: "facilities",
              include: [
                {
                  model: Files,
                  as: "photoUrl",
                  attributes: ["storage_uri"],
                  required: false,
                },
              ],
            },
          ],
        },
        {
          model: Developer,
          as: "developer",
          include: [
            {
              model: Files,
              as: "profilePicture",
              attributes: ["storage_uri"],
            },
          ],
        },
        {
          model: Promotion,
          as: "promotion",
        },
        {
          model: ListingAddress,
          as: "address",
          attributes: [
            "address_line1",
            "latitude",
            "longitude",
          ],
        },
        {
          model: Agent,
          as: "agent",
          include: [
            {
              model: Files,
              as: "profileUrl",
              attributes: ["storage_uri"],
            },
          ],
        },
      ],
    });

    if (!listing) {
      return null;
    }
    const data = listing.toJSON();


    let profile_picture = null;
    if (data.developer) {
      profile_picture = data.developer?.profilePicture?.storage_uri ? getPublicS3Url(data.developer?.profilePicture.storage_uri) : null;
      data.developer.profile_picture = profile_picture;
      delete data.developer.profilePicture;
    }
    let profile_url = null;
    if (data.agent) {
      profile_url = data.agent?.profileUrl?.storage_uri ? getPublicS3Url(data.agent?.profileUrl.storage_uri) : null;
      data.agent.profile_picture = profile_url;
      delete data.agent.profileUrl;
    }

    if (data.area && data.area.facilities) {
      data.area.facilities.forEach((facility: any) => {
        facility.photo_url = facility.photoUrl?.storage_uri ? getPublicS3Url(facility.photoUrl.storage_uri) : null;
        delete facility.photoUrl;
      });
    }
    const address_line1 = data.address?.address_line1;
    const latitude = data.address?.latitude;
    const longitude = data.address?.longitude;
    delete data.address;

    return {

      listing: {
        ...data,
        address_line1,
        latitude,
        longitude,
      },
      message: "Listing Fundamentals details fetched successfully.",
    };

  } catch (error) {
    console.log(error)
    throw error;
  }



};

export const getFundamentals = async (id: string, transaction?: Transaction) => {

  try {
    const listing = await findByIdWithAttributes(id, [
      "id",
      "name",
      "status",
      "description",
      "type",
      "sales_date",
      "annual_net_income",
      "annual_net_yield",
      "price_per_sqft",
      "asking_price",
    ],
      { transaction });

    if (!listing) {
      throw new Error("Listing not found");
    }

    const media = await findOneListingMedia({
      where: { listing_id: id },
      attributes: [
        "photos",
        "video_links",
        "floorplans",
        "investment_memo",
      ],
    });

    return {
      listing: {
        ...listing.toJSON(),
        media: {
          photos: media?.photos || [],
          video_links: media?.video_links || [],
          floorplans: media?.floorplans || [],
          investment_memo: media?.investment_memo || [],
        },
      },
      message: "Listing Fundamentals details fetched successfully.",
    };
  } catch (error) {
    throw error;
  }
};

export const getListingById = async (id: string, transaction?: Transaction) => {
  return findByIdWithAttributes(id, [
    "id",
    "name",
    "description",
    "type",
    "sales_date",
    "annual_net_income",
    "annual_net_yield",
    "price_per_sqft",
    "asking_price",
    "status",
  ],
    { transaction });
};


export const getListingMedia = async (
  id: string,
  transaction?: Transaction
) => {
  const media = await findMediaByListingId(id, { transaction });
  if (!media) {
    return {
      photos: [],
      video_links: [],
      floorplans: [],
      investment_memo: null,
    };
  }
  return media;
};

export const getListingFinancials = async (
  id: string,
  transaction?: Transaction
) => {
  return findLatestFinancials(id, { transaction });
};

export const getListingFees = async (id: string, transaction?: Transaction) => {
  return findFees(id, { transaction });
};

export const getListingClosing = async (
  id: string,
  transaction?: Transaction
) => {
  return findClosing(id, { transaction });
};

export const getListingSeo = async (id: string, transaction?: Transaction) => {
  const seo = await findSeo(id, { transaction });

  if (!seo) return null;

  const listing = await findByIdWithAttributes(id, [
    "permit_number",
    "ded_registration_number",
    "rera_registration_number",
    "brn_number",
    "trakeshi_permit"
  ],
    { transaction });
  if (!listing) {
    return {
      ...seo.toJSON(),
      permit_number: "",
      ded_registration_number: "",
      rera_registration_number: "",
      brn_number: "",
      trakeshi_permit: ""
    };
  }

  return {
    ...seo.toJSON(),
    permit_number: listing.permit_number ?? "",
    ded_registration_number: listing.ded_registration_number ?? "",
    rera_registration_number: listing.rera_registration_number ?? "",
    brn_number: listing.brn_number ?? "",
    trakeshi_permit: listing.trakeshi_permit ?? ""
  };
};

export const getListingLabels = async (
  id: string,
  transaction?: Transaction
) => {
  const fin = await findLatestFinancials(id, { transaction });
  if (!fin) return [];
  const labels: string[] = [];
  const gross = Number(fin.gross_yield_pct);
  if (!Number.isNaN(gross)) {
    if (gross >= 7) labels.push("Excellent");
    else if (gross >= 5) labels.push("Good");
    else labels.push("Average");
  }
  if (fin.LTV_pct !== null && fin.LTV_pct !== undefined && fin.LTV_pct < 60)
    labels.push("Low LTV");
  return labels;
};

export const getCalculatorSessionTemplate = async (
  id: string,
  transaction?: Transaction
) => {
  const session = await findLatestCalculatorSession(id, { transaction });
  if (session) return session;
  const listing = await findById(id, { transaction });
  if (!listing) return null;
  return {
    input_json: { listing_id: id, currency: listing.get("currency") || null },
    output_json: null,
  };
};

export const commitFinancials = async (
  listingId: string,
  payload: any,
  outerTx?: Transaction
) => {
  const transaction = outerTx ?? (await db.sequelize.transaction());
  try {
    const record = await createListingFinancials(
      {
        listing_id: listingId,
        ...payload,
      },
      { transaction: transaction }
    );

    if (!outerTx) await transaction.commit();
    return record;
  } catch (err) {
    if (!outerTx) await transaction.rollback();
    throw err;
  }
};

export const commitCalculatorSessionToFinancials = async (
  listingId: string,
  sessionId: string,
  userId: string,
  tx?: any
) => {
  const session = await findCalculatorSessionById(sessionId, {
    transaction: tx,
  });
  if (!session) throw new Error("Calculator session not found");
  if (session.listing_id !== listingId)
    throw new Error("Session does not belong to listing");

  const inputs = session.output_json ?? session.input_json;
  const dbRow = buildFinancialsFromInputs(
    { ...inputs, listing_id: listingId },
    "v1"
  );

  const opts = { transaction: tx };
  const createdFinancials = await createFinancials(dbRow, opts);

  const labels = generateLabelsFromFinancials(createdFinancials);
  await upsertLabels(listingId, labels, "v1", opts);

  await updateSessionCommitted(sessionId, userId, { transaction: tx });

  return createdFinancials;
};

export const createCalculatorSession = async (
  listingId: string,
  body: any,
  userId?: string,
  tx?: any
) => {
  const payload = {
    listing_id: listingId,
    user_id: userId || null,
    input_json: body.input_json,
    output_json: body.output_json || null,
  };
  return createCalculatorSessionForPayload(payload, { transaction: tx });
};

export const generateLabelsFromFinancials = (fin: any) => {
  const labels: string[] = [];
  const gross = Number(fin.gross_yield_pct);
  if (!Number.isNaN(gross)) {
    if (gross >= 7) labels.push("Excellent");
    else if (gross >= 5) labels.push("Good");
    else labels.push("Average");
  }
  if (fin.LTV_pct !== null && fin.LTV_pct !== undefined && fin.LTV_pct < 60)
    labels.push("Low LTV");
  return labels;
};
