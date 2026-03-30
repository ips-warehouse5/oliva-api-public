import speakeasy from "speakeasy";
import QRCode from "qrcode";
import { createError } from "@/helpers/common";
import { findOneUser } from "@/repositories/UserRepository";
import { createMFA, findOneMFA, updateMFA } from "@/repositories/MFARepository";
import { encryptSecret, decryptSecret } from "@/helpers/cryptoHelper";
import { Transaction } from "sequelize";

/**
 * Generate 2FA secret and QR code for user
 */
export const generateTwoFactorSecret = async (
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

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `Oliva (${user.email})`,
      issuer: "Oliva",
      length: 32,
    });

    // Encrypt the secret
    const encryptedSecret = encryptSecret(secret.base32);

    // Check if MFA entry already exists for the user
    const existingMFA = await findOneMFA({
      where: { user_id: userId },
      transaction,
    });

    if (existingMFA) {
      // Update existing MFA record (not enabled until verified)
      await updateMFA(
        {
          method: "totp",
          totp_secret_enc: JSON.stringify(encryptedSecret),
          enabled: false,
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
          user_id: userId,
          method: "totp",
          totp_secret_enc: JSON.stringify(encryptedSecret),
          enabled: false,
        },
        { transaction }
      );
    }

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url || "");

    return {
      secret: secret.base32,
      qr_code: qrCodeUrl,
      manual_entry_key: secret.base32,
      message: "Scan the QR code with Google Authenticator app",
    };
  } catch (error: any) {
    console.error("Error in generateTwoFactorSecret:", error);
    throw createError(
      error.message || "Failed to generate 2FA secret",
      error.code || "2FA_GENERATION_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Verify and activate 2FA
 */
export const verifyAndActivateTwoFactor = async (
  userId: string,
  token: string,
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

    // Fetch user's MFA record
    const mfaRecord = await findOneMFA({
      where: { user_id: userId, method: "totp" },
      transaction,
    });

    if (!mfaRecord || !mfaRecord.totp_secret_enc) {
      throw createError(
        "2FA secret not found. Please generate a new secret first",
        "2FA_SECRET_NOT_FOUND",
        400
      );
    }

    // Decrypt secret
    const encryptedSecret = JSON.parse(mfaRecord.totp_secret_enc);
    const decryptedSecret = decryptSecret(encryptedSecret);

    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: decryptedSecret,
      encoding: "base32",
      token: token,
      window: 2, // Allow 2 time steps before/after for clock skew
    });

    if (!verified) {
      throw createError(
        "Invalid verification code. Please try again",
        "INVALID_2FA_TOKEN",
        400
      );
    }

    // Activate 2FA
    await updateMFA(
      {
        enabled: true,
      },
      {
        where: { id: mfaRecord.id },
        transaction,
      }
    );

    return {
      message: "Two-factor authentication activated successfully",
      two_factor_enabled: true,
    };
  } catch (error: any) {
    console.error("Error in verifyAndActivateTwoFactor:", error);
    throw createError(
      error.message || "Failed to activate 2FA",
      error.code || "2FA_ACTIVATION_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Verify 2FA token during login
 */
export const verifyTwoFactorToken = async (
  userId: string,
  token: string,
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

    // Fetch user's MFA record
    const mfaRecord = await findOneMFA({
      where: { user_id: userId, method: "totp" },
      transaction,
    });

    if (!mfaRecord || !mfaRecord.enabled || !mfaRecord.totp_secret_enc) {
      throw createError(
        "Two-factor authentication is not enabled",
        "2FA_NOT_ENABLED",
        400
      );
    }

    // Decrypt secret
    const encryptedSecret = JSON.parse(mfaRecord.totp_secret_enc);
    const decryptedSecret = decryptSecret(encryptedSecret);

    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: decryptedSecret,
      encoding: "base32",
      token: token,
      window: 2,
    });

    if (!verified) {
      throw createError(
        "Invalid verification code",
        "INVALID_2FA_TOKEN",
        401
      );
    }

    return {
      verified: true,
      message: "2FA verification successful",
    };
  } catch (error: any) {
    console.error("Error in verifyTwoFactorToken:", error);
    throw createError(
      error.message || "Failed to verify 2FA token",
      error.code || "2FA_VERIFICATION_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Disable 2FA
 */
export const disableTwoFactor = async (
  userId: string,
  token: string,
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

    // Fetch user's MFA record
    const mfaRecord = await findOneMFA({
      where: { user_id: userId, method: "totp" },
      transaction,
    });

    if (!mfaRecord || !mfaRecord.enabled) {
      throw createError(
        "Two-factor authentication is not enabled",
        "2FA_NOT_ENABLED",
        400
      );
    }

    // Decrypt secret
    const encryptedSecret = JSON.parse(mfaRecord.totp_secret_enc);
    const decryptedSecret = decryptSecret(encryptedSecret);

    // Verify the token before disabling
    const verified = speakeasy.totp.verify({
      secret: decryptedSecret,
      encoding: "base32",
      token: token,
      window: 2,
    });

    if (!verified) {
      throw createError(
        "Invalid verification code",
        "INVALID_2FA_TOKEN",
        401
      );
    }

    // Disable 2FA
    await updateMFA(
      {
        enabled: false,
        totp_secret_enc: null,
      },
      {
        where: { id: mfaRecord.id },
        transaction,
      }
    );

    return {
      message: "Two-factor authentication disabled successfully",
      two_factor_enabled: false,
    };
  } catch (error: any) {
    console.error("Error in disableTwoFactor:", error);
    throw createError(
      error.message || "Failed to disable 2FA",
      error.code || "2FA_DISABLE_FAILED",
      error.statusCode || 500
    );
  }
};

/**
 * Get 2FA status
 */
export const getTwoFactorStatus = async (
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

    // Fetch user's MFA record
    const mfaRecord = await findOneMFA({
      where: { user_id: userId, method: "totp" },
      transaction,
    });

    return {
      two_factor_enabled: mfaRecord?.enabled || false,
      has_secret: !!mfaRecord?.totp_secret_enc,
    };
  } catch (error: any) {
    console.error("Error in getTwoFactorStatus:", error);
    throw createError(
      error.message || "Failed to get 2FA status",
      error.code || "2FA_STATUS_FAILED",
      error.statusCode || 500
    );
  }
};
