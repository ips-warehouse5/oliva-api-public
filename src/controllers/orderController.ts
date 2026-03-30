import { Request, Response } from "express";
import { db } from "@/models";
import { createOrder, getOrderById } from "@/services/orderService";
import generalResponse from "@/helpers/generalResponse";

export const createOrderHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const payload = req.body;
    const order = await createOrder(payload, tx);
    await tx.commit();
    return generalResponse(res, order, "Order created", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("createOrderHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};

export const getOrderHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const order = await getOrderById(id, tx);
    await tx.commit();
    if (!order)
      return generalResponse(res, null, "Order not found", "error", 404);
    return generalResponse(res, order, "Order fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getOrderHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      error.code || "INTERNAL_ERROR",
      500
    );
  }
};
