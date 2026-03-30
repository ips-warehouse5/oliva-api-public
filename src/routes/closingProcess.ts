import { Router } from "express";

import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  ClosingProcessIdParamSchema,
  CreateClosingProcessSchema,
  ListClosingProcessesSchema,
  UpdateClosingProcessSchema,
} from "@/helpers/validationSchema/closingProcess";
import {
  createClosingProcessHandler,
  getClosingProcess,
  listClosingProcessesHandler,
  updateClosingProcessHandler,
} from "@/controllers/closingProcessController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateClosingProcessSchema),
  createClosingProcessHandler
);
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(ClosingProcessIdParamSchema, "params"),
  getClosingProcess
);
router.get(
  "/",
  authMiddleware,
  validationMiddleware(ListClosingProcessesSchema, "query"),
  listClosingProcessesHandler
);
router.put(
  "/:id",
  authMiddleware,
  validationMiddleware(ClosingProcessIdParamSchema, "params"),
  validationMiddleware(UpdateClosingProcessSchema),
  updateClosingProcessHandler
);

export default router;
