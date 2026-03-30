import { createError, generateOTP, hashPassword } from "@/helpers/common";
import { findOneUser, createUser } from "@/repositories/UserRepository";
import { Transaction } from "sequelize";
import { db } from "@/models";
import { queueMail } from "@/helpers/sendEmail";
import { createUserOTP } from "@/repositories/UserOTPRepository";
import { createTokenBlacklist } from "@/repositories/TokenBlacklistRepository";
import { findOneMFA } from "@/repositories/MFARepository";
import { sendPhoneOTP } from "@/helpers/smsHelper";
import { verifyMFA } from "./mfaServices";
import { verifyOTPPhone } from "./otpService";

const { User } = db;

export const registerUser = async (
  userData: {
    email: string;
    consent: boolean;
  },
  transaction: Transaction
) => {
  try {
    const { email, consent } = userData;

    // Validate input data
    if (!email || !consent) {
      throw createError(
        "Email and consent are required",
        "MISSING_FIELDS",
        400
      );
    }

    // Check if user already exists
    const existingUser = await findOneUser({
      where: { email: email.toLowerCase(), deleted_at: null },
      transaction,
    });

    if (existingUser) {
      // Allow re-registration only if user is not verified (status is "pending")
      if (existingUser.status !== "pending") {
        throw createError(
          "User with this email already exists",
          "USER_EXISTS",
          409
        );
      }
      // If user exists but is not verified, return the existing user
      // This allows them to register again
      return {
        user: {
          id: existingUser.id,
          email: existingUser.email,
        },
        message:
          "User registered successfully. Please check your email for verification code.",
      };
    }

    // Create user within transaction (only if user doesn't exist)
    const newUser = await createUser(
      {
        email,
        status: "pending",
      },
      { transaction }
    );

    // Access the actual data values instead of the shadowed properties
    const userId = newUser.dataValues?.id || newUser.getDataValue("id");

    if (!newUser || !userId) {
      throw createError(
        "Failed to create user account",
        "USER_CREATION_FAILED",
        500
      );
    }

    // Schedule registration follow-up emails
    // Import is at the top of the file
    const { scheduleRegistrationEmails } = require("./scheduledEmailService");
    scheduleRegistrationEmails(userId).catch((error: any) => {
      console.error("Error scheduling registration emails:", error);
      // Don't throw - email scheduling shouldn't block registration
    });

    return {
      user: {
        id: userId,
        email: newUser.dataValues?.email || newUser.getDataValue("email"),
      },
      message:
        "User registered successfully. Please check your email for verification code.",
    };
  } catch (error) {
    console.log("error", error);
    console.error("Error in signupUser service:", error);
    throw error;
  }
};

export const loginUser = async (
  userData: {
    email: string;
  },
  transaction: Transaction
) => {
  try {
    const { email } = userData;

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

    const existingMFA = await findOneMFA({
      where: { user_id: existingUser.id },
      transaction,
    });

    if (!existingMFA) {
      throw createError(
        "2FA not setup for the user",
        "2FA_SETUP_NOT_COMPLETED",
        409
      );
    }

    if (existingMFA.method === "sms") {
      const sent = await sendPhoneOTP(existingMFA.phone_e164);
    }

    return { success: true, method: existingMFA.method };
  } catch (error) {
    console.log("error", error);
    console.error("Error in signupUser service:", error);
    throw error;
  }
};

export const verifyLoginUser = async (
  userData: {
    email: string;
    code: string;
  },
  transaction: Transaction
) => {
  try {
    const { email, code } = userData;

    // Validate input data
    if (!email || !code) {
      throw createError("Email and code are required", "MISSING_FIELDS", 400);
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

    const existingMFA = await findOneMFA({
      where: { user_id: existingUser.id },
      transaction,
    });

    if (!existingMFA) {
      throw createError(
        "2FA not setup for the user",
        "2FA_SETUP_NOT_COMPLETED",
        409
      );
    }

    if (existingMFA.method === "sms") {
      const result = await verifyOTPPhone(
        {
          phoneNumber: existingMFA.phone_e164,
          otp: code,
        },
        transaction
      );
      if (!result) {
        throw createError("Error verifying OTP", "ERROR_VERIFYING_OTP", 409);
      }

      return { success: true, user: existingUser };
    } else {
      const result = await verifyMFA(
        { userId: existingUser.id, code },
        transaction
      );
      if (!result) {
        throw createError("Error verifying TOTP", "ERROR_VERIFYING_TOTP", 409);
      }
      return { success: true, user: existingUser };
    }
  } catch (error) {
    console.log("error", error);
    console.error("Error in login service:", error);
    throw error;
  }
};

export const logoutUser = async (
  userData: {
    token: string;
  },
  transaction: Transaction
) => {
  try {
    const { token } = userData;
    if (token) {
      await createTokenBlacklist(
        {
          token,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
        { transaction }
      );
    }

    return { success: true };
  } catch (error) {
    console.log("error", error);
    console.error("Error in signupUser service:", error);
    throw error;
  }
};
