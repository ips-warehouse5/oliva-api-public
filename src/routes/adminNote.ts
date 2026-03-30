import { Router } from "express";

import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateAdminNoteSchema,
  ListAdminNotesSchema,
} from "@/helpers/validationSchema/adminNote";
import {
  createAdminNoteHandler,
  listAdminNotesHandler,
} from "@/controllers/adminNoteController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateAdminNoteSchema),
  createAdminNoteHandler
);
router.get(
  "/",
  authMiddleware,
  validationMiddleware(ListAdminNotesSchema, "query"),
  listAdminNotesHandler
);

export default router;
