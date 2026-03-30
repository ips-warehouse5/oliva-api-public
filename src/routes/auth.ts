import express, { Router } from "express";
import {
  RegisterUserSchema,
  VerifyOTPSchema,
  SendOTPSchema,
  SetupMFASchema,
  VerifyMFASchema,
  LoginUserSchema,
  VerifyLoginSchema,
  UpdateTokenSchema,
} from "../helpers/validationSchema/auth";
import {
  registerUserController,
  sendOTPController,
  setup2FAController,
  verifyOTPController,
  verify2FAController,
  loginController,
  logoutController,
  verifyLoginContoller,
  generateAdminLoginToken,
  updateTokenController,
} from "@/controllers/authController";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware } from "@/middlewares/auth";

const router: Router = express.Router();

/**
 * endpoint:
 *   name: /register
 *   description: Register user with email address
 */

router.post(
  "/register",
  validationMiddleware(RegisterUserSchema),
  registerUserController
);

/**
 * endpoint:
 *   name: /otp/send
 *   description: Send otp to the user for email/phone number
 */
router.post(
  "/otp/send",
  validationMiddleware(SendOTPSchema),
  sendOTPController
);

/**
 * endpoint:
 *   name: /otp/verify
 *   description: Verify otp for email/phone number
 */
router.post(
  "/otp/verify",
  validationMiddleware(VerifyOTPSchema),
  verifyOTPController
);

/**
 * endpoint:
 *   name: /2fa/setup
 *   description: User can setup 2fa using mobile / totp
 */
router.post(
  "/2fa/setup",
  authMiddleware,
  validationMiddleware(SetupMFASchema),
  setup2FAController
);

/**
 * endpoint:
 *   name: /2fa/setup
 *   description: Verify OTP for 2fa
 */
router.post(
  "/2fa/verify",
  authMiddleware,
  validationMiddleware(VerifyMFASchema),
  verify2FAController
);

/**
 * endpoint:
 *   name: /login
 *   description: User login via email
 */
router.post("/login", validationMiddleware(LoginUserSchema), loginController);

/**
 * endpoint:
 *   name: /verifyLogin
 *   description: Verify OTP for LOGIN
 */
router.post(
  "/verifyLogin",
  validationMiddleware(VerifyLoginSchema),
  verifyLoginContoller
);

/**
 * endpoint:
 *   name: /logout
 *   description: Logout user
 */
router.post("/logout", logoutController);

/**
 * endpoint:
 *   name: /generate-admin-token
 *   description: Generate Login token for Admin
 */
router.get("/generate-admin-token", generateAdminLoginToken);

/**
 * endpoint:
 *   name: /update-token
 *   description: Refresh JWT token by providing old token
 */
router.post(
  "/update-token",
  authMiddleware,
  validationMiddleware(UpdateTokenSchema),
  updateTokenController
);

export default router;
