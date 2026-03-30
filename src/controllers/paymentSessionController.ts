import { Request, Response } from "express";
import { db } from "@/models";
import {
  createPaymentSession,
  getPaymentSessionById,
  patchPaymentSession,
} from "@/services/paymentSessionService";
import generalResponse from "@/helpers/generalResponse";

export const createPaymentSessionHandler = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const created = await createPaymentSession(req.body, tx);
    await tx.commit();
    return generalResponse(
      res,
      created,
      "Payment session created",
      "success",
      201
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("createPaymentSessionHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const getPaymentSession = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const session = await getPaymentSessionById(id, tx);
    await tx.commit();
    if (!session)
      return generalResponse(
        res,
        null,
        "Payment session not found",
        "error",
        404
      );
    return generalResponse(
      res,
      session,
      "Payment session fetched",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("getPaymentSession error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const updatePaymentSessionHandler = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const patch = req.body;
    const updated = await patchPaymentSession(id, patch, tx);
    await tx.commit();
    if (!updated)
      return generalResponse(
        res,
        null,
        "Payment session not found",
        "error",
        404
      );
    return generalResponse(
      res,
      updated,
      "Payment session updated",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("updatePaymentSessionHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
