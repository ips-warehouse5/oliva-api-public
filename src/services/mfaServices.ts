import { createError } from "@/helpers/common";
import { findOneUser, updateUser } from "@/repositories/UserRepository";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import { encryptSecret, decryptSecret } from "@/helpers/cryptoHelper";
import { createMFA, findOneMFA, updateMFA } from "@/repositories/MFARepository";
import { sendPhoneOTP, verifyPhoneOTP } from "@/helpers/smsHelper";

export const setupMFA = async (
  mfaData: {
    userId: string;
  },
  transaction
) => {
  try {
    // Find user by ID
    const existingUser = await findOneUser({
      where: { id: mfaData.userId, deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError("User does not exist", "USER_NOT_EXISTS", 409);
    }

    // Generate TOTP secret
    const secret = speakeasy.generateSecret({
      name: `Oliva:${existingUser.email}`,
      issuer: 'Oliva',
    });

    const encryptedSecret = encryptSecret(secret.base32);

    // Check if MFA entry already exists for the user
    const existingMFA = await findOneMFA({
      where: { user_id: existingUser.id },
      transaction,
    });

    console.log("existingMFA", existingMFA);
    if (existingMFA) {
      // Update existing MFA record
      await updateMFA(
        {
          method: "totp",
          totp_secret_enc: JSON.stringify(encryptedSecret),
        },
        {
          where: { id: existingMFA.id },
          transaction,
        }
      );
    } else {
      // Create new MFA record
      await createMFA(
        {
          user_id: existingUser.id,
          method: "totp",
          totp_secret_enc: JSON.stringify(encryptedSecret),
        },
        { transaction }
      );
    }

    await transaction.commit();

    // Generate QR code
    const qrCodeDataURL = await qrcode.toDataURL(secret.otpauth_url!);

    return {
      success: true,
      method: "totp",
      otpauth_url: secret.otpauth_url,
      qrCodeDataURL,
    };
  } catch (error: any) {
    console.error("setupMFA error:", error);
    throw createError(
      `Failed to setup MFA: ${error.message}`,
      "MFA_SETUP_FAILED",
      500
    );
  }
};

export const setupPhoneMFA = async (
  mfaData: {
    userId: string;
    phoneNumber: string;
  },
  transaction
) => {
  try {
    // Find user by ID
    const existingUser = await findOneUser({
      where: { id: mfaData.userId, deleted_at: null },
      transaction,
    });

    if (!existingUser) {
      throw createError("User does not exist", "USER_NOT_EXISTS", 409);
    }

    const sent = await sendPhoneOTP(mfaData.phoneNumber);

    if (!sent) {
      throw createError("Failed to send OTP SMS", "SMS_SEND_FAILED", 500);
    }

    // Check if MFA entry already exists for the user
    const existingMFA = await findOneMFA({
      where: { user_id: existingUser.id },
      transaction,
    });

    if (existingMFA) {
      console.log("existingMFA", existingMFA);
      // Update existing MFA record
      await updateMFA(
        {
          method: "sms",
          phone_e164: mfaData.phoneNumber,
          totp_secret_enc: "",
        },
        {
          where: { id: existingMFA.id },
          transaction,
        }
      );
    } else {
      // Create new MFA record
      // Save MFA record in DB
      await createMFA(
        {
          user_id: existingUser.id,
          method: "sms",
          phone_e164: mfaData.phoneNumber,
        },
        { transaction }
      );
    }

    await transaction.commit();

    // Generate QR code
    return {
      success: true,
      method: "sms",
    };
  } catch (error: any) {
    console.error("setupMFA error:", error);
    throw createError(
      `Failed to setup MFA: ${error.message}`,
      "MFA_SETUP_FAILED",
      500
    );
  }
};

export const verifyPhoneMFA = async (
  mfaData: {
    userId: string;
    code: string;
  },
  transaction
) => {
  try {
    // Fetch user's MFA record
    const mfaRecord = await findOneMFA({
      where: { user_id: mfaData.userId, method: "sms" },
      transaction,
    });

    if (!mfaRecord) {
      throw createError("MFA record not found", "MFA_NOT_FOUND", 404);
    }

    const otpResult = await verifyPhoneOTP(mfaRecord.phone_e164, mfaData.code);

    if (!otpResult.success) {
      throw createError("Invalid TOTP code", "INVALID_TOTP", 400);
    }

    //update user
    await updateUser(
      { phone: mfaRecord.phone_e164 }, // data
      {
        where: { id: mfaRecord.user_id }, // args
        transaction,
      }
    );

    await transaction.commit();

    return { success: true, message: "MFA verified successfully" };
  } catch (error: any) {
    console.error("verifyMFA error:", error);
    throw createError(
      `Failed to verify MFA: ${error.message}`,
      "MFA_VERIFY_FAILED",
      500
    );
  }
};

export const verifyMFA = async (
  mfaData: {
    userId: string;
    code: string;
  },
  transaction
) => {
  try {
    // Fetch user's MFA record
    const mfaRecord = await findOneMFA({
      where: { user_id: mfaData.userId, method: "totp" },
      transaction,
    });

    if (!mfaRecord) {
      throw createError("MFA record not found", "MFA_NOT_FOUND", 404);
    }

    if (!mfaRecord.totp_secret_enc) {
      throw createError("MFA secret not set up", "MFA_NOT_SETUP", 400);
    }

    // Decrypt secret
    const encryptedSecret = JSON.parse(mfaRecord.totp_secret_enc);
    const decryptedSecret = decryptSecret(encryptedSecret);

    // Verify TOTP token
    const verified = speakeasy.totp.verify({
      secret: decryptedSecret,
      encoding: "base32",
      token: mfaData.code,
      window: 1, // allows 1-step window before/after
    });

    if (!verified) {
      throw createError("Invalid TOTP code", "INVALID_TOTP", 400);
    }

    return { success: true, message: "MFA verified successfully" };
  } catch (error: any) {
    console.error("verifyMFA error:", error);
    throw createError(
      `Failed to verify MFA: ${error.message}`,
      "MFA_VERIFY_FAILED",
      500
    );
  }
};

//Get user MFA
export const getUserMFA = async (user: any) => {
  try {
    const mfaData = await findOneMFA({
      where: {
        user_id: user.id,
      },
    });

    return { mfaData };
  } catch (error) {
    console.error("Error in getUserByIDService:", error);
    throw error;
  }
};
