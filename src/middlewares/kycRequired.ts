// middleware/requireKYC.ts
import { Request, Response, NextFunction } from "express";
import { getUserKYCStatus } from "../services/kycService";

/**
 * Middleware to require valid KYC for protected routes
 */
export async function requireKYC(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.id;

    const kycStatus = await getUserKYCStatus(userId);

    if (!kycStatus.is_valid) {
      return res.status(403).json({
        success: false,
        error: "KYC verification required",
        data: {
          kyc_status: kycStatus.status,
          action_required: "complete_kyc",
          can_renew: kycStatus.can_renew,
          renewals_used: kycStatus.renewals_this_year,
          renewals_limit: 3,
        },
      });
    }

    next();
  } catch (error) {
    console.error("[requireKYC] Error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to verify KYC status",
    });
  }
}
