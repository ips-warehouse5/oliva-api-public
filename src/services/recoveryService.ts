import { createError } from "@/helpers/common";
import {
  findOneUser,
  createUser,
  updateUser,
} from "@/repositories/UserRepository";
import { Transaction } from "sequelize";
import { db } from "@/models";
import crypto from "crypto";
import {
  createPhoneRecoveryToken,
  findOnePhoneRecoveryToken,
} from "@/repositories/PhoneRecoveryTokenRepository";
import { queueMail } from "@/helpers/sendEmail";
import { sendPhoneOTP, verifyPhoneOTP } from "@/helpers/smsHelper";

export const recoveryRequest = async (
  userData: {
    email: string;
    isDebugMode: boolean;
  },
  transaction: Transaction
) => {
  try {
    const { email, isDebugMode } = userData;

    // Validate input data
    if (!email) {
      throw createError("Email is required", "MISSING_FIELDS", 400);
    }

    // Check if user already exists
    const existingUser = await findOneUser({
      where: { email: email.toLowerCase(), deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError(
        "User with this email does not exists",
        "USER_NOT_EXISTS",
        409
      );
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
    await createPhoneRecoveryToken(
      {
        user_id: existingUser.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
      },
      { transaction }
    );

    const resetLink = `${process.env.FRONTEND_URL}/recover-phone?token=${rawToken}`;

    if (!isDebugMode) {
      const emailContext = {
        first_name: existingUser.dataValues?.first_name ?? "",
        last_name: existingUser.dataValues?.last_name ?? "",
        reset_link: resetLink,
        year: new Date().getFullYear(),
      };

      await queueMail(
        email,
        "Recover your phone number",
        emailContext,
        undefined,
        undefined,
        "phone-recovery"
      );
    }

    return {
      success: true,
      message: "Recovery link sent to your email",
      resetLink: isDebugMode ? resetLink : undefined,
    };
  } catch (error) {
    console.error("Error in requestPhoneRecovery:", error);
    throw error;
  }
};

export const confirmPhoneRecovery = async (
  recoveryData: {
    token: string;
    newPhone: string;
  },
  transaction: Transaction
) => {
  try {
    const { token, newPhone } = recoveryData;

    if (!token || !newPhone) {
      throw createError(
        "Token and new phone number are required",
        "MISSING_FIELDS",
        400
      );
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const tokenRecord = await findOnePhoneRecoveryToken({
      where: {
        token_hash: tokenHash,
        used_at: null,
      },
      transaction,
    });

    if (!tokenRecord) {
      throw createError("Invalid or used token", "INVALID_TOKEN", 400);
    }

    if (new Date(tokenRecord.expires_at) < new Date()) {
      throw createError("Token has expired", "TOKEN_EXPIRED", 400);
    }

    const sent = await sendPhoneOTP(newPhone);

    if (!sent) {
      throw createError("Failed to send OTP SMS", "SMS_SEND_FAILED", 500);
    }

    return { success: true };
  } catch (error) {
    console.error("Error in confirmPhoneRecovery:", error);
    throw error;
  }
};

export const verifyPhoneRecovery = async (
  verifyData: {
    phoneNumber: string;
    otp: string;
    token: string;
  },
  transaction: Transaction
) => {
  try {
    const { phoneNumber, otp, token } = verifyData;

    if (!phoneNumber || !otp) {
      throw createError(
        "Phone number and OTP are required",
        "MISSING_FIELDS",
        400
      );
    }

    const otpRecord = await verifyPhoneOTP(phoneNumber, otp);

    if (!otpRecord.success) {
      throw new Error("Invalid or expired OTP");
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const tokenRecord = await findOnePhoneRecoveryToken({
      where: {
        token_hash: tokenHash,
        used_at: null,
      },
      transaction,
    });

    if (!tokenRecord) {
      throw createError("Invalid token", "INVALID_TOKEN", 400);
    }

    const update = await updateUser(
      { phone: phoneNumber }, // data
      {
        where: { id: tokenRecord.user_id }, // args
        transaction,
      }
    );

    if (!update) {
      throw createError(
        "Failed to update user",
        "UPDATE_USER_PHONE_FAILED",
        500
      );
    }
    return {
      success: true,
      message: "OTP verified successfully and Updated phone number",
    };
  } catch (error) {
    console.error("Error in verifyPhoneRecovery:", error);
    throw error;
  }
};
