import { Router } from "express";
import {
  uploadDocumentController,
  removeDocumentController,
  getDocumentsController,
  initializeApplicationController,
  updateConsentController,
  submitApplicationController,
} from "../controllers/financingApplicationController";
import { multerInterceptorConfigDocument } from "@/utils/multerConfig";

const router = Router();

router.post(
  "/init",
  initializeApplicationController
);

router.post(
  "/:applicationId/documents",
  multerInterceptorConfigDocument(["application/pdf", "image/jpg", "image/jpeg", "image/png"], 10),
  uploadDocumentController
);

router.get(
  "/:applicationId/documents",
  getDocumentsController
);

router.delete(
  "/:applicationId/documents/:documentId",
  removeDocumentController
);

router.patch(
  "/:applicationId/consent",
  updateConsentController
);

router.post(
  "/:applicationId/submit",
  submitApplicationController
);

export default router;
