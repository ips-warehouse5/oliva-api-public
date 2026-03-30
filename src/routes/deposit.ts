import { Router } from "express";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateDepositSchema,
  DepositIdParamSchema,
  ListDepositsSchema,
  UpdateDepositSchema,
} from "@/helpers/validationSchema/deposit";
import {
  createDepositHandler,
  getDeposit,
  listDepositsHandler,
  updateDepositHandler,
} from "@/controllers/depositController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateDepositSchema),
  createDepositHandler
);
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(DepositIdParamSchema, "params"),
  getDeposit
);
router.get(
  "/",
  authMiddleware,
  validationMiddleware(ListDepositsSchema, "query"),
  listDepositsHandler
);
router.put(
  "/:id",
  authMiddleware,
  validationMiddleware(DepositIdParamSchema, "params"),
  validationMiddleware(UpdateDepositSchema),
  updateDepositHandler
);

export default router;
