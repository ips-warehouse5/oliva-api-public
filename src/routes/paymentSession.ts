import { Router } from "express";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreatePaymentSessionSchema,
  PaymentSessionIdParamSchema,
} from "@/helpers/validationSchema/paymentSession";
import {
  createPaymentSessionHandler,
  getPaymentSession,
} from "@/controllers/paymentSessionController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreatePaymentSessionSchema),
  createPaymentSessionHandler
);
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(PaymentSessionIdParamSchema, "params"),
  getPaymentSession
);

export default router;
