import express, { Router } from "express";
import validationMiddleware from "@/middlewares/validations";
import {
  RecoveryPhoneConfirmSchema,
  RecoveryPhoneRequestSchema,
  RecoveryVerifyOTPSchema,
} from "@/helpers/validationSchema/recovery";
import {
  recoveryPhoneConfirmController,
  recoveryPhoneOTPVerifyController,
  recoveryPhoneRequestController,
} from "@/controllers/recoveryController";

const router: Router = express.Router();

/**
 * endpoint:
 *   name: /recover-phone/request
 *   description: Revocery request to email
 */

router.post(
  "/recover-phone/request",
  validationMiddleware(RecoveryPhoneRequestSchema),
  recoveryPhoneRequestController
);

/**
 * endpoint:
 *   name: /recovery/confirm
 *   description: Confirm recovery email
 */
router.post(
  "/recover-phone/confirm",
  validationMiddleware(RecoveryPhoneConfirmSchema),
  recoveryPhoneConfirmController
);

/**
 * endpoint:
 *   name: /recovery/verify-phone
 *   description: Vefiry phone otp for recovery email
 */
router.post(
  "/recover-phone/verify-phone",
  validationMiddleware(RecoveryVerifyOTPSchema),
  recoveryPhoneOTPVerifyController
);

export default router;
