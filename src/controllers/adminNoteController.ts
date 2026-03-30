import { Request, Response } from "express";
import { db } from "@/models";
import {
  createAdminNote,
  listAdminNotes,
  patchAdminNote,
} from "@/services/adminNoteService";
import generalResponse from "@/helpers/generalResponse";

export const createAdminNoteHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const created = await createAdminNote(req.body, tx);
    await tx.commit();
    return generalResponse(res, created, "Admin note created", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("createAdminNoteHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const listAdminNotesHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const results = await listAdminNotes(req.query, tx);
    await tx.commit();
    return generalResponse(res, results, "Admin notes fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("listAdminNotesHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const updateAdminNoteHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const patch = req.body;
    const updated = await patchAdminNote(id, patch, tx);
    await tx.commit();
    if (!updated)
      return generalResponse(res, null, "Admin note not found", "error", 404);
    return generalResponse(res, updated, "Admin note updated", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("updateAdminNoteHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
