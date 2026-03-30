import { Request, Response } from "express";
import { db } from "@/models";
import {
  createDeposit,
  getDepositById,
  listDeposits,
  patchDeposit,
} from "@/services/depositService";
import generalResponse from "@/helpers/generalResponse";

export const createDepositHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const created = await createDeposit(req.body, tx);
    await tx.commit();
    return generalResponse(res, created, "Deposit created", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("createDeposit error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const getDeposit = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const dep = await getDepositById(id, tx);
    await tx.commit();
    if (!dep)
      return generalResponse(res, null, "Deposit not found", "error", 404);
    return generalResponse(res, dep, "Deposit fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getDeposit error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const listDepositsHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const results = await listDeposits(req.query, tx);
    await tx.commit();
    return generalResponse(res, results, "Deposits fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("listDeposits error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const updateDepositHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const patch = req.body;
    const updated = await patchDeposit(id, patch, tx);
    await tx.commit();
    if (!updated)
      return generalResponse(res, null, "Deposit not found", "error", 404);
    return generalResponse(res, updated, "Deposit updated", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("updateDeposit error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
