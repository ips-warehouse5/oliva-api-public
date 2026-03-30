import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  createListing,
  updateListingMedia,
  updateListingClosing,
  updateListingSeo,
  overrideListingLabels,
  updateListingFees,
  updateListingFinancials,
  getAllListings,
  updateListingFundamentalsDetails,
  updateListingRelationsDetails,
  updateListingStatus,
  deleteListingMedia,
  deleteListing,
  getListingBySlug
} from "@/services/admin/listingService";
import { getListingById } from "@/services/listingService";
import { runBehomesSync } from "@/workers/BeHomesWorker";


export const startFetchingBehomesController = async (req: Request, res: Response) => {
  try {

    await runBehomesSync("offplan");
    return generalResponse(res, null, "Sync started successfully", "success", 200);
  } catch (error: any) {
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


export const checkSlugController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { slug } = req.body;
    const listing = await getListingBySlug(slug, tx);

    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Slug is available", "success", 200);
    }

    await tx.commit();
    return generalResponse(res, null, "Slug is not available", "error", 200);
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

export const deleteListingController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const listing = await getListingById(id, tx);

    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Listing not found", "error", 200);
    }

    const deletedListing = await deleteListing(id, tx);
    await tx.commit();
    return generalResponse(res, null, deletedListing.message, "success", 200);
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

export const updateListingStatusController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const listing = await getListingById(id, tx);

    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Listing not found", "error", 404);
    }

    const updatedListing = await updateListingStatus(id, req.body, tx);
    await tx.commit();
    return generalResponse(res, updatedListing, "Listing status updated", "success", 200);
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

export const deleteListingMediaController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const listing = await getListingById(id, tx);

    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Listing not found", "error", 404);
    }

    const deletedMedia = await deleteListingMedia(id, req.body, tx);
    await tx.commit();
    return generalResponse(res, null, deletedMedia.message, "success", 200);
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

export const updateListingRelationsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const listing = await getListingById(id, tx);

    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Listing not found", "error", 404);
    }


    const updatedListing = await updateListingRelationsDetails(id, req.body, tx);
    await tx.commit();
    return generalResponse(res, updatedListing, "Listing relations details updated", "success", 200);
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


export const updateListingFundamentalsDetailsController = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const listing = await getListingById(id, tx);


    if (!listing) {
      await tx.commit();
      return generalResponse(res, null, "Listing not found", "error", 404);

    }

    console.log("req.files", req.files)
    const updatedListing = await updateListingFundamentalsDetails(id, req.body, req.files, tx, req.user.id);
    await tx.commit();
    return generalResponse(res, updatedListing, "Listing fundamentals details updated", "success", 200);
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
export const createListingController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const listing = await createListing(req.body, transaction);
    await transaction.commit();

    return generalResponse(
      res,
      listing,
      "Listing created successfully",
      "success",
      201
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error creating listing:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to create listing",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateListingMediaController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateListingMedia(req.params.id, req.body, transaction);
    await transaction.commit();

    return generalResponse(res, null, "Listing media updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error updating media:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update media",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateListingFeesController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateListingFees(req.params.id, req.body, transaction);
    await transaction.commit();

    return generalResponse(res, null, "Listing fees updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error updating fees:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update fees",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateListingClosingController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateListingClosing(req.params.id, req.body, transaction);
    await transaction.commit();

    return generalResponse(
      res,
      null,
      "Listing closing details updated",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error updating closing:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update closing",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateListingSeoController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateListingSeo(req.params.id, req.body, transaction);
    await transaction.commit();

    return generalResponse(res, null, "Listing SEO updated", "success", 200);
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error updating SEO:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update SEO",
      "error",
      error.statusCode || 500
    );
  }
};

export const overrideListingLabelsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await overrideListingLabels(req.params.id, req.body.labels, transaction);
    await transaction.commit();

    return generalResponse(
      res,
      null,
      "Listing labels overridden",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error overriding labels:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to override labels",
      "error",
      error.statusCode || 500
    );
  }
};

export const updateListingFinancialsController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    await updateListingFinancials(req.params.id, req.body, transaction);
    await transaction.commit();

    return generalResponse(
      res,
      null,
      "Listing financials updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error updating financials:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to update financials",
      "error",
      error.statusCode || 500
    );
  }
};

export const getAllListingsController = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();

    const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
    const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
    const search = (req.query.search || req.query['search ']) as string;
    const sortBy = (req.query.sortBy || req.query['sortBy ']) as string;
    const sortOrder = (req.query.sortOrder || req.query['sortOrder ']) as string;

    const result = await getAllListings(transaction, page, limit, search, sortBy, sortOrder);
    await transaction.commit();

    return generalResponse(res, result, "Listings retrieved", "success", 200);
  } catch (error: any) {
    console.error("Error retrieving listings:", error);
    return generalResponse(
      res,
      null,
      error.message || "Failed to retrieve listings",
      "error",
      error.statusCode || 500
    );
  }
};