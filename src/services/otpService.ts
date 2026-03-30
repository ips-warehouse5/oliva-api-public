import { Op } from "sequelize";
import { createError, generateOTP } from "@/helpers/common";
import { findOneUser } from "@/repositories/UserRepository";
import { db } from "@/models";
import { queueMail, queueMailWithPostmarkTemplate } from "@/helpers/sendEmail";
import { sendPhoneOTP, verifyPhoneOTP } from "@/helpers/smsHelper";
import {
  createUserOTP,
  findOneUserOTP,
} from "@/repositories/UserOTPRepository";
import { log } from "handlebars/runtime";
import { POSTMARK_TEMPLATE_NAMES } from "@/helpers/constants";
import envs from "@/utils/envConfig";

// export const sendOTPEmail = async (
//   otpData: {
//     email: string;
//     isDebugMode: boolean | undefined;
//   },
//   transaction
// ) => {
//   try {
//     const existingUser = await findOneUser({
//       where: { email: otpData.email.toLowerCase(), deleted_at: null },
//       transaction,
//     });

//     if (!existingUser) {
//       throw createError(
//         "User with this email does not exists",
//         "USER_NOT_EXISTS",
//         409
//       );
//     }

//     const otpCode = generateOTP();
//     const expiresAt = new Date();
//     expiresAt.setMinutes(expiresAt.getMinutes() + 10);

//     await createUserOTP({
//       user_id: existingUser.id,
//       otp: otpCode,
//       type: "email",
//       expires_at: expiresAt,
//     });

//     if (!otpData.isDebugMode) {
//       // Send email asynchronously (non-blocking)
//       const userEmail =
//         existingUser.dataValues?.email || existingUser.getDataValue("email");

//       const emailContext = {
//         first_name: existingUser.dataValues?.first_name ?? "",
//         last_name: existingUser.dataValues?.last_name ?? "",
//         otp_code: otpCode,
//         year: new Date().getFullYear(),
//       };

//       await queueMail(
//         userEmail,
//         "Verify Your Email",
//         emailContext,
//         undefined,
//         undefined,
//         "otp-verification"
//       );
//     }

//     return { success: true, otp: otpData.isDebugMode ? otpCode : undefined };
//   } catch (emailError) {
//     console.error("Failed to send OTP email:", emailError);
//     throw createError(
//       `Failed to send email: ${emailError.message}`,
//       "EMAIL_SEND_FAILED",
//       500
//     );
//   }
// };


export const sendOTPEmail = async (
  otpData: {
    email: string;
    isDebugMode: boolean | undefined;
  },
  transaction
) => {
  try {
    const existingUser = await findOneUser({
      where: { email: otpData.email.toLowerCase(), deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError(
        "User with this email does not exists",
        "USER_NOT_EXISTS",
        409
      );
    }

    const otpCode = generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    await createUserOTP({
      user_id: existingUser.id,
      otp: otpCode,
      type: "email",
      expires_at: expiresAt,
    });

    if (!otpData.isDebugMode) {
      // Send email asynchronously (non-blocking)
      const userEmail =
        existingUser.dataValues?.email || existingUser.getDataValue("email");

      await queueMailWithPostmarkTemplate(
        userEmail,
        POSTMARK_TEMPLATE_NAMES.OTP_VERIFICATION, // Postmark template alias
        {
          logoUrl: envs.LOGO_URL,
          otp: otpCode,
          bookCallUrl: envs.BOOK_CALL_URL,
          year: new Date().getFullYear().toString(),
        }
      );
    }

    return { success: true, otp: otpData.isDebugMode ? otpCode : undefined };
  } catch (emailError) {
    console.error("Failed to send OTP email:", emailError);
    throw createError(
      `Failed to send email: ${emailError.message}`,
      "EMAIL_SEND_FAILED",
      500
    );
  }
};

export const verifyOTPEmail = async (
  otpData: {
    email: string;
    otp: string;
    type: string;
  },
  transaction
) => {
  try {
    const existingUser = await findOneUser({
      where: { email: otpData.email.toLowerCase(), deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError(
        "User with this email does not exists",
        "USER_NOT_EXISTS",
        409
      );
    }

    const otpRecord = await findOneUserOTP({
      where: {
        user_id: existingUser.id,
        otp: otpData.otp,
        type: otpData.type,
        expires_at: { [Op.gt]: new Date() },
      },
    });

    if (!otpRecord) {
      throw new Error("Invalid or expired OTP");
    }

    otpRecord.is_used = true;
    await otpRecord.save({ transaction });

    existingUser.status = "active";
    await existingUser.save({ transaction });

    // Cancel any pending registration follow-up emails
    const { cancelScheduledEmails } = require("./scheduledEmailService");
    cancelScheduledEmails(existingUser.id).catch((error: any) => {
      console.error("Error cancelling scheduled emails:", error);
      // Don't throw - email cancellation shouldn't block OTP verification
    });

    return {
      success: true,
      message: "OTP verified successfully",
      user: existingUser,
    };
  } catch (error) {
    console.error("Failed to verify OTP:", error);
    throw createError(
      error.message || "Failed to verify OTP",
      error.code || "OTP_VERIFY_FAILED",
      error.statusCode || 500
    );
  }
};

export const sendOTPPhone = async (
  otpData: {
    phoneNumber: string;
    isDebugMode?: boolean;
  },
  transaction
) => {
  try {
    //Find user by phone number
    const existingUser = await findOneUser({
      where: { phone: otpData.phoneNumber, deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError(
        "User with this phone number does not exist",
        "USER_NOT_EXISTS",
        409
      );
    }

    //Send SMS
    const userPhone =
      existingUser.dataValues?.phone || existingUser.getDataValue("phone");

    const sent = await sendPhoneOTP(userPhone);

    if (!sent) {
      throw createError("Failed to send OTP SMS", "SMS_SEND_FAILED", 500);
    }

    return { success: true };
  } catch (smsError: any) {
    console.error("Failed to send OTP SMS:", smsError);
    throw createError(
      `Failed to send SMS: ${smsError.message}`,
      "SMS_SEND_FAILED",
      500
    );
  }
};

export const verifyOTPPhone = async (
  otpData: {
    phoneNumber: string;
    otp: string;
  },
  transaction
) => {
  try {
    const existingUser = await findOneUser({
      where: { phone: otpData.phoneNumber, deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError(
        "User with this email does not exists",
        "USER_NOT_EXISTS",
        409
      );
    }

    const userPhone =
      existingUser.dataValues?.phone || existingUser.getDataValue("phone");

    const otpRecord = await verifyPhoneOTP(userPhone, otpData.otp);

    if (!otpRecord.success) {
      throw new Error("Invalid or expired OTP");
    }

    return {
      success: true,
      user: existingUser,
      message: "OTP verified successfully",
    };
  } catch (error) {
    console.error("Failed to verify OTP:", error);
    throw createError(
      error.message || "Failed to verify OTP",
      error.code || "OTP_VERIFY_FAILED",
      error.statusCode || 500
    );
  }
};
