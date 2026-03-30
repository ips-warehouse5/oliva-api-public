import { Router } from "express";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateActionLogSchema,
  ListActionLogsSchema,
} from "@/helpers/validationSchema/actionLog";
import {
  createActionLogHandler,
  listActionLogsHandler,
} from "@/controllers/actionLogController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateActionLogSchema),
  createActionLogHandler
);
router.get(
  "/",
  authMiddleware,
  validationMiddleware(ListActionLogsSchema, "query"),
  listActionLogsHandler
);

export default router;
