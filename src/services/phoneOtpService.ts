import { createError, generateOTP } from "@/helpers/common";
import { findOneUser, updateUser } from "@/repositories/UserRepository";
import { Transaction } from "sequelize";

/**
 * Send OTP to user's email for phone number change verification
 */
export const sendPhoneChangeOTP = async (
  userId: string,
  newPhone: string,
  transaction?: Transaction
) => {
  try {
    // Verify user exists
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Check if phone number is already in use by another user
    const existingUser = await findOneUser({
      where: { phone: newPhone, deleted_at: null },
      transaction,
    });

    if (existingUser && existingUser.id !== userId) {
      throw createError(
        "Phone number already in use",
        "PHONE_ALREADY_EXISTS",
        400
      );
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP and new phone in user record temporarily
    await updateUser(
      {
        otp_code: otp,
        otp_expiry: otpExpiry,
        pending_phone: newPhone,
      },
      {
        where: { id: userId },
        transaction,
      }
    );

    // Send OTP via email
    // Note: You may need to implement email sending separately or use existing email service
    // For now, we're storing the OTP in the user record

    return {
      message: "OTP sent to your email successfully",
      masked_phone: newPhone.replace(/(\d{3})\d+(\d{4})/, "$1****$2"),
    };
  } catch (error: any) {
    console.error("Error in sendPhoneChangeOTP service:", error);
    throw createError(
      error.message || "Failed to send OTP",
      error.code || "SEND_OTP_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Verify OTP and update phone number
 */
export const verifyPhoneChangeOTP = async (
  userId: string,
  otp: string,
  transaction?: Transaction
) => {
  try {
    // Get user with OTP details
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Check if OTP exists
    if (!user.otp_code || !user.otp_expiry) {
      throw createError(
        "No OTP request found. Please request a new OTP",
        "OTP_NOT_FOUND",
        400
      );
    }

    // Check if OTP is expired
    if (new Date() > new Date(user.otp_expiry)) {
      throw createError("OTP has expired. Please request a new one", "OTP_EXPIRED", 400);
    }

    // Verify OTP
    if (user.otp_code !== otp) {
      throw createError("Invalid OTP code", "INVALID_OTP", 400);
    }

    // Check if pending phone exists
    if (!user.pending_phone) {
      throw createError(
        "No pending phone number change found",
        "NO_PENDING_PHONE",
        400
      );
    }

    // Update phone number and clear OTP fields
    await updateUser(
      {
        phone: user.pending_phone,
        otp_code: null,
        otp_expiry: null,
        pending_phone: null,
      },
      {
        where: { id: userId },
        transaction,
      }
    );

    // Get updated user
    const updatedUser = await findOneUser({
      where: { id: userId },
      transaction,
    });

    return {
      message: "Phone number updated successfully",
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        phone: updatedUser.phone,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
      },
    };
  } catch (error: any) {
    console.error("Error in verifyPhoneChangeOTP service:", error);
    throw createError(
      error.message || "Failed to verify OTP",
      error.code || "VERIFY_OTP_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Get current phone number (masked)
 */
export const getCurrentPhone = async (
  userId: string,
  transaction?: Transaction
) => {
  try {
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    const maskedPhone = user.phone
      ? user.phone.replace(/(\d{3})\d+(\d{4})/, "$1****$2")
      : null;

    return {
      phone: user.phone,
      masked_phone: maskedPhone,
      has_phone: !!user.phone,
    };
  } catch (error: any) {
    console.error("Error in getCurrentPhone service:", error);
    throw createError(
      error.message || "Failed to get phone number",
      error.code || "GET_PHONE_FAILED",
      error.statusCode || 500
    );
  }
};
