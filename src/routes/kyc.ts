// routes/kyc.ts
import express from "express";
import {
  initiateKYCController,
  handleKYCWebhookController,
  getKYCStatusController,
  getUserKYCStatusController,
} from "../controllers/kycController";
// import { authenticateUser } from "../middleware/auth";

const router = express.Router();

// Initiate KYC verification
router.post("/initiate", initiateKYCController);

// Webhook endpoint (no auth - validated by IP/signature)
router.post("/webhook", handleKYCWebhookController);

// Get specific KYC status
router.get("/status/:kyc_id", getKYCStatusController);

// Get current user's KYC status
router.get("/user/status", getUserKYCStatusController);

export default router;
