import { Request, Response } from "express";
import { db } from "@/models";
import {
  getClosingDocument as getAllClosingDocumentForClosing,
  getClosingDocumentById,
  listDocumentsByProcess,
  createDocument,
  patchDocument,
  ensureMOUForProcess,
} from "@/services/closingDocumentService";
import generalResponse from "@/helpers/generalResponse";

export const getAllClosingDocument = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const doc = await getAllClosingDocumentForClosing(tx);
    await tx.commit();
    if (!doc)
      return generalResponse(res, null, "Document not found", "error", 404);
    return generalResponse(res, doc, "Document fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getClosingDocument error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
export const getClosingDocument = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const doc = await getClosingDocumentById(id, tx);
    await tx.commit();
    if (!doc)
      return generalResponse(res, null, "Document not found", "error", 404);
    return generalResponse(res, doc, "Document fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("getClosingDocument error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const listClosingDocumentsByProcess = async (
  req: Request,
  res: Response
) => {
  const tx = await db.sequelize.transaction();
  try {
    const { processId } = req.params;
    const docs = await listDocumentsByProcess(processId, tx);
    await tx.commit();
    return generalResponse(res, docs, "Documents fetched", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("listClosingDocumentsByProcess error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const createClosingDocument = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const payload = req.body;
    const created = await createDocument(payload, tx);
    await tx.commit();
    return generalResponse(res, created, "Document created", "success", 201);
  } catch (error: any) {
    await tx.rollback();
    console.error("createClosingDocument error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const updateClosingDocument = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const payload = req.body;
    const updated = await patchDocument(id, payload, tx);
    await tx.commit();
    if (!updated)
      return generalResponse(res, null, "Document not found", "error", 404);
    return generalResponse(res, updated, "Document updated", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("updateClosingDocument error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};

export const ensureMOUHandler = async (req: Request, res: Response) => {
  const tx = await db.sequelize.transaction();
  try {
    const { processId } = req.params;
    const uploaderId = req.body?.uploader_id || null;
    const doc = await ensureMOUForProcess(processId, uploaderId, tx);
    await tx.commit();
    return generalResponse(res, doc, "MOU ensured", "success", 200);
  } catch (error: any) {
    await tx.rollback();
    console.error("ensureMOUHandler error:", error);
    return generalResponse(
      res,
      null,
      error.message || "Internal server error",
      "error",
      500
    );
  }
};
