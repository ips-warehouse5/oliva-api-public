// routes/kyb.ts
import express from "express";
import {
  initiateKYBController,
  handleKYBWebhookController,
  getKYBStatusController,
  getUserKYBStatusController,
  uploadKYBDocument,
} from "../controllers/kybController";
// import { authMiddleware } from "../middlewares/auth";
import multer from "multer";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Initiate KYB verification
router.post("/initiate", initiateKYBController);

// Webhook endpoint (no auth)
router.post("/webhook", handleKYBWebhookController);

// Get specific KYB status
router.get("/status/:kyb_id", getKYBStatusController);

// Get current user's KYB status
router.get("/user/status", getUserKYBStatusController);

// Upload company document
router.post("/upload-document", upload.single("file"), uploadKYBDocument);

export default router;
