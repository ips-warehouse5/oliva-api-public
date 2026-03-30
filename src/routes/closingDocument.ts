import { Router } from "express";

import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  ClosingDocumentIdParamSchema,
  CreateClosingDocumentSchema,
  UpdateClosingDocumentSchema,
  ListByProcessSchema,
} from "@/helpers/validationSchema/closingDocument";
import {
  createClosingDocument,
  getAllClosingDocument,
  getClosingDocument,
  listClosingDocumentsByProcess,
  updateClosingDocument,
} from "@/controllers/closingDocumentController";

const router = Router();

router.get("/", authMiddleware, getAllClosingDocument);

router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(ClosingDocumentIdParamSchema, "params"),
  getClosingDocument
);
router.get(
  "/process/:processId",
  authMiddleware,
  validationMiddleware(ListByProcessSchema, "params"),
  listClosingDocumentsByProcess
);
router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateClosingDocumentSchema),
  createClosingDocument
);
router.put(
  "/:id",
  authMiddleware,
  validationMiddleware(ClosingDocumentIdParamSchema, "params"),
  validationMiddleware(UpdateClosingDocumentSchema),
  updateClosingDocument
);

export default router;
