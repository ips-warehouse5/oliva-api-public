import { Router } from "express";
import {
  getAllFinancingApplicationsController,
  getFinancingApplicationByIdController,
  updateFinancingApplicationStatusController,
  deleteFinancingApplicationController,
} from "@/controllers/admin/financingApplicationController";
import {
  FinancingApplicationIdParamSchema,
  FinancingApplicationQuerySchema,
  UpdateFinancingApplicationStatusSchema,
} from "@/helpers/validationSchema/admin/financingApplication";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";

const router = Router();

router.get(
  "/",
  authMiddleware,
  validationMiddleware(FinancingApplicationQuerySchema, "query"),
  getAllFinancingApplicationsController
);

router.get(
  "/:id",
  validationMiddleware(FinancingApplicationIdParamSchema, "params"),
  getFinancingApplicationByIdController
);

router.patch(
  "/:id/status",
  validationMiddleware(FinancingApplicationIdParamSchema, "params"),
  validationMiddleware(UpdateFinancingApplicationStatusSchema),
  updateFinancingApplicationStatusController
);

router.delete(
  "/:id",
  validationMiddleware(FinancingApplicationIdParamSchema, "params"),
  deleteFinancingApplicationController
);

export default router;
