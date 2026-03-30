// controllers/kycController.ts
import { Request, Response } from "express";
import {
  initiateKYC,
  handleKYCWebhook as processKYCWebhook,
  getKYCStatus as fetchKYCStatus,
  getUserKYCStatus as fetchUserKYCStatus,
} from "../services/kycService";
import generalResponse from "../helpers/generalResponse";

/**
 * POST /api/kyc/initiate
 * Initiate KYC verification for authenticated user
 */
export async function initiateKYCController(req: Request, res: Response) {
  try {
    // const userId = req.user!.id;
    const userId = "43bb54f9-a3dd-4b7e-8860-9afbc4088588";
    const userAgent = req.headers["user-agent"];
    const ipAddress = req.ip;

    const result = await initiateKYC(userId, userAgent, ipAddress);

    return generalResponse(
      res,
      result,
      "KYC verification initiated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYC Controller] Initiation error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to initiate KYC verification",
      "error",
      400
    );
  }
}

/**
 * POST /api/kyc/webhook
 * Handle iDenfy webhook callbacks
 */
export async function handleKYCWebhookController(req: Request, res: Response) {
  try {
    const payload = req.body;

    // Log webhook for debugging
    console.log("[KYC Webhook] Received:", {
      scanRef: payload.scanRef,
      status: payload.status?.overall,
      timestamp: new Date().toISOString(),
    });

    // Process webhook asynchronously
    processKYCWebhook(payload).catch((error) => {
      console.error("[KYC Webhook] Processing error:", error);
    });

    // Respond immediately to iDenfy
    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error("[KYC Webhook] Error:", error);

    // Still return 200 to prevent iDenfy from retrying
    return res.status(200).json({ success: false, error: error.message });
  }
}

/**
 * GET /api/kyc/status/:kyc_id
 * Get KYC verification status by ID
 */
export async function getKYCStatusController(req: Request, res: Response) {
  try {
    const { kyc_id } = req.params;
    const userId = req.user!.id;

    const status = await fetchKYCStatus(kyc_id, userId);

    return generalResponse(
      res,
      status,
      "KYC status retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYC Controller] Status error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to get KYC status",
      "error",
      404
    );
  }
}

/**
 * GET /api/users/me/kyc-status
 * Get current user's KYC status (for gating)
 */
export async function getUserKYCStatusController(req: Request, res: Response) {
  try {
    const userId = req.user!.id;

    const status = await fetchUserKYCStatus(userId);

    return generalResponse(
      res,
      status,
      "User KYC status retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYC Controller] User status error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to get user KYC status",
      "error",
      500
    );
  }
}
