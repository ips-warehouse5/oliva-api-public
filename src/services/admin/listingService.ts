import { Transaction, where } from "sequelize";
import { createError } from "@/helpers/common";
import {
  createListing as createListingRepo,
  upsertListingClosing,
  getAlllistings,
  findById,
  updateListing as updateListingRepo,
  getListingsWithPagination
} from "@/repositories/ListingRepository";
import { upsertListingMedia, findAllListingMedia, createListingMedia, findOneListingMedia } from "@/repositories/ListingMediaRepository";
import { upsertListingFees, findOneListingFees, createListingFees, updateListingFees as updateListingFeesRepo } from "@/repositories/ListingFeesRepository";
import { findOneListingSEO, updateListingSEO, createListingSEO } from "@/repositories/ListingSEORepository";
import { upsertListingLabels } from "@/repositories/ListingLabelsRepository";
import { upsertListingFinancials, findOneListingFinancials, createListingFinancials, updateListingFinancials as updateListingFinancialsRepo } from "@/repositories/ListingFinancialsRepository";
import { uploadToS3, deleteFromS3, getPublicS3Url } from "@/utils/s3-utils";
import AreaRepository from "../../repositories/AreaRepository";
import DeveloperRepository from "../../repositories/DeveloperRepository";
import PromotionRepository from "../../repositories/PromotionRepository";
import AgentRepository from "../../repositories/AgentRepository";
import { createListingAddress, updateListingAddress, findOneListingAddress } from "../../repositories/ListingAddressesRepository";
import { latitude } from "@/helpers/validationSchema/admin/listing";
import { findOneAdvisor } from "@/repositories/AdvisorsRepository";
import envs from "@/utils/envConfig";
import { db } from "@/models";
const {
  Listing,
  ListingSEO
} = db;
import { Op } from "sequelize";


type MediaField = "photos" | "video_links" | "floorplans" | "investment_memo";


export const getListingBySlug = async (slug: string, transaction?: Transaction) => {
  return ListingSEO.findOne({
    where: { slug: slug },
    transaction,
  });
}

export const deleteListing = async (id: string, transaction?: Transaction) => {

  try {
    await updateListingRepo({
      deleted_at: new Date(),
    }, {
      where: { id: id },
      transaction,
    });
    return {
      listing: {
        id: id,
      },
      message:
        "Listing deleted successfully.",
    };
  } catch (error) {
    console.error("Error in deleteListing service:", error);
    throw error;
  }
}

export const deleteListingMedia = async (id: string, payload: any, transaction?: Transaction) => {

  try {

    const mediaUrl = payload.url;
    const baseUrl = envs.AWS_S3_CDN_URL;
    const field: MediaField = payload.type;
    const relativePath = mediaUrl.replace(baseUrl, "");

    const media = await findOneListingMedia({
      where: { listing_id: id },
      transaction,
    });

    if (!media || !media[field]?.length) {
      return { message: "Media not found" };
    }

    // 2. Ensure URL exists in DB
    if (!media[field].includes(mediaUrl)) {
      return { message: "Media URL does not exist" };
    }


    // 3. Remove URL from DB array
    const updatedMedia = media[field].filter(
      (url: string) => url !== mediaUrl
    );

    await deleteFromS3(relativePath);
    await upsertListingMedia(
      {
        listing_id: id,
        [field]: updatedMedia,
      },
      { transaction }
    );

    return {
      listing: {
        id: id,
      },
      message:
        "Listing media deleted successfully.",
    };
  } catch (error) {
    console.error("Error in deleteListingMedia service:", error);
    throw error;
  }
}
export const updateListingStatus = async (id: string, payload: any, transaction?: Transaction) => {

  try {
    await updateListingRepo(
      {
        status: payload.status,
      },
      {
        where: { id: id },
        transaction,
      }
    );
    return {
      listing: {
        id: id,
      },
      message:
        "Listing status updated successfully.",
    };
  } catch (error) {
    console.error("Error in updateListingStatus service:", error);
    throw error;
  }
}

export const updateListingRelationsDetails = async (id: string, payload: any, transaction?: Transaction) => {

  try {

    const checkIsValidAreaId = await AreaRepository.findOne({
      where: {
        id: payload.area_id
      }
    });
    if (!checkIsValidAreaId) {
      throw createError(
        "Invalid area id",
        "INVALID_AREA_ID",
        400
      );
    }

    const checkIsValidDeveloperId = await DeveloperRepository.findOne({
      where: {
        id: payload.developer_id
      }
    });
    if (!checkIsValidDeveloperId) {
      throw createError(
        "Invalid developer id",
        "INVALID_DEVELOPER_ID",
        400
      );
    }

    const checkIsValidPromotionId = await PromotionRepository.findOne({
      where: {
        id: payload.promotion_id
      }
    });
    if (!checkIsValidPromotionId) {
      throw createError(
        "Invalid promotion id",
        "INVALID_PROMOTION_ID",
        400
      );
    }

    const checkIsValidAgentId = await AgentRepository.findOne({
      where: {
        id: payload.agent_id
      }
    });
    if (!checkIsValidAgentId) {
      throw createError(
        "Invalid agent id",
        "INVALID_AGENT_ID",
        400
      );
    }

    await updateListingRepo(
      {
        area_id: payload.area_id,
        developer_id: payload.developer_id,
        promotion_id: payload.promotion_id,
        agent_id: payload.agent_id,
        built_up_area: payload.built_up_area ? payload.built_up_area : null,
        beds: payload.beds ? payload.beds : null,
      },
      {
        where: { id: id },
        transaction,
      }
    );

    const address = await findOneListingAddress({ where: { listing_id: id } });
    if (!address) {
      await createListingAddress({
        listing_id: id,

        address_line1: payload.address ? payload.address : null,
        latitude: payload.latitude ? payload.latitude : null,
        longitude: payload.longitude ? payload.longitude : null,
      }, { transaction });
    } else {
      await updateListingAddress({
        address_line1: payload.address ? payload.address : null,
        latitude: payload.latitude ? payload.latitude : null,
        longitude: payload.longitude ? payload.longitude : null,

      },
        {
          where: { listing_id: id },
          transaction,
        }
      );
    }
    return {
      listing: {
        id: id,
      },
      message:
        "Listing relations details updated successfully.",
    };

  } catch (error) {
    console.error("Error in updateListingRelationsDetails service:", error);
    throw error;
  }
}

export const updateListingFundamentalsDetails = async (id: string, payload: any, files: any, transaction?: Transaction, userId?: string) => {

  try {
    await updateListingRepo(
      {
        name: payload.name,
        type: payload.type,
        description: payload.description ? payload.description : null,
        sales_date: payload.sales_date ? payload.sales_date : null,
        annual_net_income: payload.annual_net_income ? payload.annual_net_income : null,
        annual_net_yield: payload.annual_net_yield ? payload.annual_net_yield : null,
        price_per_sqft: payload.price_per_sqft ? payload.price_per_sqft : null,
        asking_price: payload.asking_price ? payload.asking_price : null,
      },
      {
        where: { id: id },
        transaction,
      }
    );
    const media = await findOneListingMedia({ where: { listing_id: id } });
    if (!media && (files.photos || files.video_links || files.floorplans || files.investment_memo)) {
      await createListingMedia({ listing_id: id }, { transaction });
    }

    const uploadFilesAndGetUrls = async (files: any[], keyPrefix: string) =>
      Promise.all(
        files.map(async (file) => {
          const { storage_uri } = await uploadToS3({
            fileBuffer: file.buffer,
            mimeType: file.mimetype,
            originalName: file.originalname,
            keyPrefix,
          });
          return getPublicS3Url(storage_uri);
        })
      );


    const mergeUnique = (
      existing?: string[] | null,
      incoming?: string[] | null
    ): string[] => {
      return Array.from(new Set([
        ...(existing ?? []),
        ...(incoming ?? [])
      ]));
    };

    const updates: any = {};
    const keyPrefix = `listing_media/${id}`;

    if (files.photos?.length) {
      const uploaded = await uploadFilesAndGetUrls(files.photos, keyPrefix);
      updates.photos = mergeUnique(media?.photos, uploaded);
    }

    if (files.video_links?.length) {
      const uploaded = await uploadFilesAndGetUrls(files.video_links, keyPrefix);
      updates.video_links = mergeUnique(media?.video_links, uploaded);
    }

    if (files.floorplans?.length) {
      const uploaded = await uploadFilesAndGetUrls(files.floorplans, keyPrefix);
      updates.floorplans = mergeUnique(media?.floorplans, uploaded);
    }

    if (files.investment_memo?.length) {
      const uploaded = await uploadFilesAndGetUrls(files.investment_memo, keyPrefix);
      updates.investment_memo = mergeUnique(media?.investment_memo, uploaded);
    }

    if (Object.keys(updates).length > 0) {
      await upsertListingMedia(
        {
          listing_id: id,
          ...updates,
        },
        { transaction }
      );
    }

    return {
      listing: {
        id: id,
      },
      message:
        "Listing Fundamentals details updated successfully.",
    };

  } catch (error) {
    throw error;
  }
};

export const createListing = async (
  {
    name,
    type,
  }: {
    name: string;
    type: string;
  },
  transaction: Transaction
) => {
  const listing = await createListingRepo(
    { name, type, status: "draft" },
    { transaction }
  );

  if (!listing?.id) {
    throw createError(
      "Failed to create listing",
      "LISTING_CREATION_FAILED",
      500
    );
  }

  return listing;
};

export const updateListingMedia = async (
  listing_id: string,
  media: {
    photos?: string[];
    video_links?: string[];
    floorplans?: string[];
    investment_memo?: string;
  },
  transaction: Transaction
) => {
  await upsertListingMedia({ listing_id, ...media }, { transaction });
};

export const updateListingFees = async (
  listing_id: string,
  fees: Record<string, number>,
  transaction: Transaction
) => {
  await upsertListingFees({ listing_id, ...fees }, { transaction });
};

export const updateListingClosing = async (
  listing_id: string,
  closing: {
    deposit_percent: number;
    deposit_amount: number;
  },
  transaction: Transaction
) => {
  await upsertListingClosing({ listing_id, ...closing }, { transaction });
};

export const updateListingSeo = async (
  listing_id: string,
  payload: any,
  transaction: Transaction
) => {


  const seo = await ListingSEO.findOne({
    where: {
      slug: payload.slug,
      listing_id: { [Op.ne]: listing_id },
    }
  });

  if (seo) {
    throw createError(
      "Slug already exists",
      "SLUG_ALREADY_EXISTS",
      400
    );
  }

  if (payload.advisor_id) {
    const advisor = await findOneAdvisor({ where: { id: payload.advisor_id } });
    if (!advisor) {
      throw createError(
        "Failed to find advisor",
        "ADVISOR_NOT_FOUND",
        404
      );
    }
  }

  await updateListingRepo(
    {
      permit_number: payload.permit_number ? payload.permit_number : null,
      ded_registration_number: payload.ded_registration_number ? payload.ded_registration_number : null,
      rera_registration_number: payload.rera_registration_number ? payload.rera_registration_number : null,
      brn_number: payload.brn_number ? payload.brn_number : null,
      tracking_code: payload.trakeshi_permit ? payload.trakeshi_permit : null,
      advisor_id: payload.advisor_id ? payload.advisor_id : null,
    },
    {
      where: { id: listing_id },
      transaction,
    }
  );

  const findSeo = await findOneListingSEO({ where: { listing_id } });
  if (!findSeo) {
    await createListingSEO({ listing_id, ...payload }, { transaction });
  } else {
    await updateListingSEO({ ...payload }, { where: { listing_id: listing_id }, transaction });
  }

  return {
    listing: {
      id: listing_id,
    },
    message:
      "Listing SEO updated successfully.",
  };
};

export const overrideListingLabels = async (
  listing_id: string,
  labels: string[],
  transaction: Transaction
) => {
  await upsertListingLabels({ listing_id, labels }, { transaction });
};

export const updateListingFinancials = async (
  listing_id: string,
  payload: any,
  transaction: Transaction
) => {

  try {


    const financial_indicators = {
      annual_net_income: payload.financial_indicators.annual_net_income,
      net_yield_pct: payload.financial_indicators.net_yield_pct,
      NOI: payload.financial_indicators.noi,
      cash_on_cash: payload.financial_indicators.cash_on_cash,
      dscr: payload.financial_indicators.dscr,
      break_even_rent: payload.financial_indicators.break_even_rent,
      irr_5yr: payload.financial_indicators.irr_5yr,
      total_cash_day_one: payload.financial_indicators.total_cash_day_one,
      total_cost_including_interest: payload.financial_indicators.total_cost_including_interest,
      listing_id: listing_id,
    };
    const maintenance_fees = payload.fees_break_down.maintenance_fees;
    const exit_fees = payload.fees_break_down.exit_fees;
    const acquisition_fees = payload.fees_break_down.acquisition_fees;
    const fees_break_down = {
      listing_id: listing_id,
      VAT: maintenance_fees.vat,
      service_charge: maintenance_fees.service_charge,
      property_management_fee: maintenance_fees.property_management_fee,
      repairs_unkeep_reserve: maintenance_fees.repairs_unkeep_reserve,
      sinking_fund_reserve: maintenance_fees.sinking_fund_reserve,
      landlord_insurance: maintenance_fees.landlord_insurance,
      vacation_period_utilities: maintenance_fees.vacation_period_utilities,
      corporate_tax: maintenance_fees.corporate_tax,

      land_department_transfer_fee: exit_fees.land_department_transfer_fee,
      brokerage_intermediation_fee: exit_fees.brokerage_intermediation_fee,
      capital_gains_tax: exit_fees.capital_gains_tax,
      morgage_relesase_fee: exit_fees.morgage_relesase_fee,

      land_department_title_fee: acquisition_fees.land_department_title_fee,
      property_valuation_fee: acquisition_fees.property_valuation_fee,
      mortgage_pre_approval_fee: acquisition_fees.mortgage_pre_approval_fee,
      mortgage_processing_fee: acquisition_fees.mortgage_processing_fee,
      mortgage_registration_fee: acquisition_fees.mortgage_registration_fee,
      oliva_intermediation_fee: acquisition_fees.oliva_intermediation_fee,
    }

    const financials = await findOneListingFinancials({ where: { listing_id: listing_id } });
    if (financials) {
      await updateListingFinancialsRepo(financial_indicators, { where: { listing_id: listing_id }, transaction });
    } else {
      await createListingFinancials(financial_indicators, { transaction });
    }

    const fees = await findOneListingFees({ where: { listing_id: listing_id } });
    if (fees) {
      await updateListingFeesRepo(fees_break_down, { where: { listing_id: listing_id }, transaction });
    } else {
      await createListingFees(fees_break_down, { transaction });
    }

    return {
      listing: {
        id: listing_id,
      },
      message:
        "Listing Financials details updated successfully.",
    };

  } catch (error) {
    console.log("error", error);
    console.error("Error in updateListingFinancials service:", error);
    throw error;
  }
};

export const getAllListings = async (
  transaction: Transaction,
  page: number = 1,
  limit: number = 12,
  search?: string,
  sortBy?: string,
  sortOrder?: string
) => {
  const result = await getListingsWithPagination(transaction, page, limit, search, sortBy, sortOrder);
  const { rows: listings, count } = result;

  // Calculate pagination metadata
  const totalPages = Math.ceil(count / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    listings: listings,
    pagination: {
      current_page: page,
      per_page: limit,
      total_items: count,
      total_pages: totalPages,
      has_next_page: hasNextPage,
      has_prev_page: hasPrevPage
    }
  };
}

