import { Request, Response } from "express";
import { db } from "@/models";
import { createActionLog, listActionLogs } from "@/services/actionLogService";
import generalResponse from "@/helpers/generalResponse";

export const createActionLogHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const created = await createActionLog(req.body, tx);
    await tx.commit();
    return generalResponse(res, created, "Action log created", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("createActionLogHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const listActionLogsHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const results = await listActionLogs(req.query, tx);
    await tx.commit();
    return generalResponse(res, results, "Action logs fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("listActionLogsHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
