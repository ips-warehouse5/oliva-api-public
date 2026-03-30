import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  generateTwoFactorSecret,
  verifyAndActivateTwoFactor,
  verifyTwoFactorToken,
  disableTwoFactor,
  getTwoFactorStatus,
} from "@/services/twoFactorAuthService";

/**
 * GET /api/v1/me/2fa/status
 * Get 2FA status
 */
export const getTwoFactorStatusController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getTwoFactorStatus(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "2FA status retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getTwoFactorStatusController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to get 2FA status";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/2fa/generate
 * Generate 2FA secret and QR code
 */
export const generateTwoFactorController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await generateTwoFactorSecret(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "2FA secret generated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in generateTwoFactorController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to generate 2FA secret";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/2fa/activate
 * Verify and activate 2FA
 */
export const activateTwoFactorController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { token } = req.body;

    const result = await verifyAndActivateTwoFactor(userId, token, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "2FA activated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in activateTwoFactorController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to activate 2FA";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/2fa/verify
 * Verify 2FA token
 */
export const verifyTwoFactorController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { token } = req.body;

    const result = await verifyTwoFactorToken(userId, token, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "2FA verified successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in verifyTwoFactorController:", error);

    const statusCode = error.statusCode || 401;
    const message = error.message || "Failed to verify 2FA token";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

/**
 * POST /api/v1/me/2fa/disable
 * Disable 2FA
 */
export const disableTwoFactorController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    const { token } = req.body;

    const result = await disableTwoFactor(userId, token, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "2FA disabled successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in disableTwoFactorController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to disable 2FA";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
