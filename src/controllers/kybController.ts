// controllers/kybController.ts
import { Request, Response } from "express";
import {
  initiateKYB,
  handleKYBWebhook as processKYBWebhook,
  getKYBStatus as fetchKYBStatus,
  getUserKYBStatus as fetchUserKYBStatus,
  KYBInitiationInput,
} from "../services/kybService";
import generalResponse from "../helpers/generalResponse";

/**
 * POST /api/kyb/initiate
 * Initiate KYB verification for authenticated user
 */
export async function initiateKYBController(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const userAgent = req.headers["user-agent"];
    const ipAddress = req.ip;

    // Validate input
    const input: KYBInitiationInput = {
      company_name: req.body.company_name,
      registration_number: req.body.registration_number,
      registration_country: req.body.registration_country,
      business_type: req.body.business_type,
      incorporation_date: req.body.incorporation_date,
      business_address: req.body.business_address,
      website: req.body.website,
      phone: req.body.phone,
      email: req.body.email,
    };

    // Validate required fields
    if (
      !input.company_name ||
      !input.registration_number ||
      !input.registration_country
    ) {
      return generalResponse(
        res,
        null,
        "company_name, registration_number, and registration_country are required",
        "error",
        400
      );
    }

    const result = await initiateKYB(userId, input, userAgent, ipAddress);

    return generalResponse(
      res,
      result,
      "KYB verification initiated successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYB Controller] Initiation error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to initiate KYB verification",
      "error",
      400
    );
  }
}

/**
 * POST /api/kyb/webhook
 * Handle KYB webhook callbacks
 */
export async function handleKYBWebhookController(req: Request, res: Response) {
  try {
    const payload = req.body;

    console.log("[KYB Webhook] Received:", {
      reference: payload.reference,
      status: payload.status,
      timestamp: new Date().toISOString(),
    });

    // Process webhook asynchronously
    processKYBWebhook(payload).catch((error) => {
      console.error("[KYB Webhook] Processing error:", error);
    });

    // Respond immediately
    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error("[KYB Webhook] Error:", error);

    // Still return 200 to prevent retries
    return res.status(200).json({ success: false, error: error.message });
  }
}

/**
 * GET /api/kyb/status/:kyb_id
 * Get KYB verification status by ID
 */
export async function getKYBStatusController(req: Request, res: Response) {
  try {
    const { kyb_id } = req.params;
    const userId = req.user!.id;

    const status = await fetchKYBStatus(kyb_id, userId);

    return generalResponse(
      res,
      status,
      "KYB status retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYB Controller] Status error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to get KYB status",
      "error",
      404
    );
  }
}

/**
 * GET /api/users/me/kyb-status
 * Get current user's KYB status (for gating)
 */
export async function getUserKYBStatusController(req: Request, res: Response) {
  try {
    const userId = req.user!.id;

    const status = await fetchUserKYBStatus(userId);

    return generalResponse(
      res,
      status,
      "User KYB status retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYB Controller] User status error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to get user KYB status",
      "error",
      500
    );
  }
}

/**
 * POST /api/kyb/upload-document
 * Upload company documents
 */
export async function uploadKYBDocument(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const { kyb_id, document_type } = req.body;
    const file = req.file;

    if (!file) {
      return generalResponse(res, null, "No file uploaded", "error", 400);
    }

    // TODO: Implement document upload logic
    // Similar to KYC document upload

    return generalResponse(
      res,
      { document_id: "doc-uuid", kyb_id },
      "Document uploaded successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("[KYB Controller] Upload error:", error);

    return generalResponse(
      res,
      null,
      error.message || "Failed to upload document",
      "error",
      500
    );
  }
}
