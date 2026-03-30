import { Request, Response } from "express";
import { db } from "@/models";
import {
  createOffer,
  getOfferById,
  listOffers,
  patchOffer,
} from "@/services/offerService";
import generalResponse from "@/helpers/generalResponse";

export const createOfferHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const payload = req.body;
    const created = await createOffer(payload, tx);
    await tx.commit();
    return generalResponse(res, created, "Offer created", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("createOffer error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const getOffer = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const offer = await getOfferById(id, tx);
    await tx.commit();
    if (!offer)
      return generalResponse(res, null, "Offer not found", "error", 404);
    return generalResponse(res, offer, "Offer fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getOffer error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const listOffersHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const results = await listOffers(req.query, tx);
    await tx.commit();
    return generalResponse(res, results, "Offers fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("listOffers error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const updateOfferHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const patch = req.body;
    const updated = await patchOffer(id, patch, tx);
    await tx.commit();
    if (!updated)
      return generalResponse(res, null, "Offer not found", "error", 404);
    return generalResponse(res, updated, "Offer updated", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("updateOffer error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
