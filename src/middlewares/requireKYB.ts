// middleware/requireKYB.ts
import { Request, Response, NextFunction } from "express";
import { getUserKYBStatus } from "../services/kybService";

/**
 * Middleware to require valid KYB for protected routes
 */
export async function requireKYB(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.id;

    const kybStatus = await getUserKYBStatus(userId);

    if (!kybStatus.is_valid) {
      return res.status(403).json({
        success: false,
        error: "KYB verification required",
        data: {
          kyb_status: kybStatus.status,
          action_required: "complete_kyb",
          can_renew: kybStatus.can_renew,
          renewals_used: kybStatus.renewals_this_year,
          renewals_limit: 3,
          company_name: kybStatus.company_name,
        },
      });
    }

    next();
  } catch (error) {
    console.error("[requireKYB] Error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to verify KYB status",
    });
  }
}
