import express, { Router } from "express";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware } from "@/middlewares/auth";
import {
  deleteUserController,
  getMeController,
  getProfileController,
  updateProfileController,
  updateAccountController,
  getDocumentsByEmploymentStatusController,
  getNotificationPreferencesController,
  updateNotificationPreferencesController,
} from "@/controllers/meController";
import {
  getPhoneController,
  sendPhoneOTPController,
  verifyPhoneOTPController,
} from "@/controllers/phoneOtpController";
import {
  getTwoFactorStatusController,
  generateTwoFactorController,
  activateTwoFactorController,
  verifyTwoFactorController,
  disableTwoFactorController,
} from "@/controllers/twoFactorAuthController";
import {
  getDocumentsHubController,
  uploadDocumentController,
  updateDocumentController,
  deleteDocumentController,
  getKYCStatusController,
} from "@/controllers/documentsHubController";
import { UpdateProfileSchema, UpdateAccountSchema } from "@/helpers/validationSchema/me";
import { UpdateNotificationPreferencesSchema } from "@/helpers/validationSchema/notificationPreferences";
import { SendPhoneOTPSchema, VerifyPhoneOTPSchema } from "@/helpers/validationSchema/phoneOtp";
import { TwoFactorTokenSchema } from "@/helpers/validationSchema/twoFactorAuth";
import { UploadDocumentSchema } from "@/helpers/validationSchema/documentsHub";
import { multerInterceptorConfigProfilePicture, multerInterceptorConfigDocument, IMAGE_TYPES } from "@/utils/multerConfig";

const router: Router = express.Router();

router.get("/", authMiddleware, getMeController);

router.put(
  "/account",
  authMiddleware,
  multerInterceptorConfigProfilePicture(IMAGE_TYPES, 5),
  validationMiddleware(UpdateAccountSchema),
  updateAccountController
);

router.put(
  "/profile",
  authMiddleware,
  validationMiddleware(UpdateProfileSchema),
  updateProfileController
);

router.get("/profile", authMiddleware, getProfileController);

router.get("/phone", authMiddleware, getPhoneController);

router.post(
  "/phone/send-otp",
  authMiddleware,
  validationMiddleware(SendPhoneOTPSchema),
  sendPhoneOTPController
);

router.post(
  "/phone/verify-otp",
  authMiddleware,
  validationMiddleware(VerifyPhoneOTPSchema),
  verifyPhoneOTPController
);

router.get(
  "/notification-preferences",
  authMiddleware,
  getNotificationPreferencesController
);

router.put(
  "/notification-preferences",
  authMiddleware,
  validationMiddleware(UpdateNotificationPreferencesSchema),
  updateNotificationPreferencesController
);

// Two-Factor Authentication Routes
router.get("/2fa/status", authMiddleware, getTwoFactorStatusController);

router.post("/2fa/generate", authMiddleware, generateTwoFactorController);

router.post(
  "/2fa/activate",
  authMiddleware,
  validationMiddleware(TwoFactorTokenSchema),
  activateTwoFactorController
);

router.post(
  "/2fa/verify",
  authMiddleware,
  validationMiddleware(TwoFactorTokenSchema),
  verifyTwoFactorController
);

router.post(
  "/2fa/disable",
  authMiddleware,
  validationMiddleware(TwoFactorTokenSchema),
  disableTwoFactorController
);

// Documents Hub Routes
router.get("/documents-hub", authMiddleware, getDocumentsHubController);

router.post(
  "/documents-hub/upload",
  authMiddleware,
  multerInterceptorConfigDocument(["application/pdf", "image/jpg", "image/jpeg", "image/png"], 10),
  validationMiddleware(UploadDocumentSchema),
  uploadDocumentController
);

router.put(
  "/documents-hub/:documentId",
  authMiddleware,
  multerInterceptorConfigProfilePicture(["pdf", "jpg", "jpeg", "png"], 10),
  updateDocumentController
);

router.delete(
  "/documents-hub/:documentId",
  authMiddleware,
  deleteDocumentController
);

router.get("/kyc-status", authMiddleware, getKYCStatusController);

router.delete(
  "/delete-user",
  authMiddleware,
  deleteUserController
);

router.get(
  "/employment-status/:employmentStatusId",
//   authMiddleware,
  getDocumentsByEmploymentStatusController
);

export default router;
