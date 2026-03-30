import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  confirmPhoneRecovery,
  recoveryRequest,
  verifyPhoneRecovery,
} from "@/services/recoveryService";

export const recoveryPhoneRequestController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { email, isDebugMode } = req.body;

    const result = await recoveryRequest(
      {
        email,
        isDebugMode,
      },
      transaction
    );

    // Commit transaction after successful service call
    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Reset link sent successfully.",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in recoveryPhoneRequestController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Reset failed";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const recoveryPhoneConfirmController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { token, newPhone } = req.body;

    const result = await confirmPhoneRecovery({ token, newPhone }, transaction);

    // Commit transaction after successful service call
    await transaction.commit();

    return generalResponse(
      res,
      result,
      "OTP sent successfully.",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in recoveryPhoneConfirmController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to confirm phone recovery";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const recoveryPhoneOTPVerifyController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { phoneNumber, otp, token } = req.body;

    const result = await verifyPhoneRecovery(
      { phoneNumber, otp, token },
      transaction
    );

    // Commit transaction after successful service call
    await transaction.commit();

    return generalResponse(
      res,
      result,
      "OTP Verifed successfully.",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in recoveryPhoneConfirmController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to confirm phone recovery";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
