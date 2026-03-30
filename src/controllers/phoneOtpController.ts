import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  sendPhoneChangeOTP,
  verifyPhoneChangeOTP,
  getCurrentPhone,
} from "@/services/phoneOtpService";


/**
 * GET /api/v1/me/phone
 * Get current phone number (masked)
 */
export const getPhoneController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getCurrentPhone(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Phone number retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getPhoneController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to retrieve phone number";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/phone/send-otp
 * Send OTP for phone number change
 */
export const sendPhoneOTPController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { phone } = req.body;

    const result = await sendPhoneChangeOTP(userId, phone, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "OTP sent successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in sendPhoneOTPController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to send OTP";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/phone/verify-otp
 * Verify OTP and update phone number
 */
export const verifyPhoneOTPController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { otp } = req.body;

    const result = await verifyPhoneChangeOTP(userId, otp, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Phone number updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in verifyPhoneOTPController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to verify OTP";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
