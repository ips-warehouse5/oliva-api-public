import { Request, Response } from "express";
import { db } from "@/models";
import {
  getClosingProcessById,
  listClosingProcesses,
  createClosingProcess,
  patchClosingProcess,
} from "@/services/closingProcessService";
import generalResponse from "@/helpers/generalResponse";

export const createClosingProcessHandler = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const payload = {
      ...req.body,
      current_status: "PENDING",
      current_phase: "INITIATED",
    };
    const created = await createClosingProcess(payload, tx);
    await tx.commit();
    return generalResponse(
      res,
      created,
      "Closing process created",
      "success",
      201
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("createClosingProcess error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const getClosingProcess = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const proc = await getClosingProcessById(id, tx);
    await tx.commit();
    if (!proc)
      return generalResponse(
        res,
        null,
        "Closing process not found",
        "error",
        404
      );
    return generalResponse(
      res,
      proc,
      "Closing process fetched",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("getClosingProcess error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const listClosingProcessesHandler = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const results = await listClosingProcesses(req.query, tx);
    await tx.commit();
    return generalResponse(
      res,
      results,
      "Closing processes fetched",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("listClosingProcesses error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const updateClosingProcessHandler = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const patch = req.body;
    const updated = await patchClosingProcess(id, patch, tx);
    await tx.commit();
    if (!updated)
      return generalResponse(
        res,
        null,
        "Closing process not found",
        "error",
        404
      );
    return generalResponse(
      res,
      updated,
      "Closing process updated",
      "success",
      200
    );
  } catch (error: any) {
    await tx.rollback();
    console.error("updateClosingProcess error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
