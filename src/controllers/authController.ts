import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import {
  registerUser as registerUserService,
  loginUser,
  logoutUser,
  verifyLoginUser,
} from "@/services/authService";
import { getUserRole } from "@/services/roleService";
import {
  sendOTPEmail,
  sendOTPPhone,
  verifyOTPEmail,
  verifyOTPPhone,
} from "@/services/otpService";
import { generateAccessToken, refreshToken } from "@/services/jwtService";
import {
  getUserMFA,
  setupMFA,
  setupPhoneMFA,
  verifyMFA,
  verifyPhoneMFA,
} from "@/services/mfaServices";
import { assignDefaultCustomerRole } from "@/services/roleService";


export const registerUserController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { email, consent } = req.body;

    const result = await registerUserService(
      {
        email,
        consent,
      },
      transaction
    );

    await assignDefaultCustomerRole(result.user.id, transaction);
    // Commit transaction after successful service call
    await transaction.commit();

    return generalResponse(
      res,
      {
        user_id: result.user.id,
        email: result.user.email,
      },
      "User registered successfully.",
      "success",
      201
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in registerUser controller:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Registration failed";
    const code = error.code || "INTERNAL_SERVER_ERROR";
    return generalResponse(res, null, message, code, statusCode);
  }
};

export const sendOTPController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { email, phoneNumber, isDebugMode } = req.body;

    let result;

    if (email) {
      // Email flow
      result = await sendOTPEmail({ email, isDebugMode }, transaction);
    } else if (phoneNumber) {
      // Phone flow (you’ll need a sendOTPPhone service, e.g. Twilio/SNS)
      result = await sendOTPPhone({ phoneNumber, isDebugMode }, transaction);
    } else {
      throw generalResponse(
        res,
        null,
        "Either email or phoneNumber must be provided",
        "error",
        400
      );
    }

    // Commit transaction after successful service call
    await transaction.commit();

    return generalResponse(
      res,
      {
        success: result.success,
        otp: isDebugMode ? result.otp : undefined,
      },
      "OTP Sent successfully. Please check your email for verification code.",
      "success",
      isDebugMode ? 200 : 204
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error sending OTP:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Send OTP failed";
    const code = error.code || "INTERNAL_SERVER_ERROR";
    return generalResponse(res, null, message, code, statusCode);
  }
};

export const verifyOTPController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { email, phoneNumber, otp } = req.body;

    if (!otp || (!email && !phoneNumber)) {
      await transaction.rollback();
      return generalResponse(
        res,
        null,
        "OTP and either email or phoneNumber must be provided",
        "error",
        400
      );
    }

    let isVerified = false;
    let user;

    if (email) {
      const result = await verifyOTPEmail(
        { email, otp, type: "email" },
        transaction
      );
      isVerified = result.success;
      user = result.user;
    } else if (phoneNumber) {
      const result = await verifyOTPPhone({ phoneNumber, otp }, transaction);
      console.log("result", result);
      isVerified = result.success;
      user = result.user;
    }

    if (!isVerified) {
      await transaction.rollback();
      return generalResponse(res, null, "Invalid or expired OTP", "error", 400);
    }

    const mfaDetails = await getUserMFA({ id: user.id });

    const token = generateAccessToken({
      id: user.id, email: user.email,
      access_status: user.access_status
    });

    await transaction.commit();

    // Set token in cookies
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // Set true only in production with HTTPS
      sameSite: "lax",
      path: "/",
    });

    return generalResponse(
      res,
      { token, mfaData: mfaDetails.mfaData },
      "OTP verified successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error verifying OTP in Controller:", error);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Failed to setup 2FA";
    const code = error.code || "INTERNAL_SERVER_ERROR";

    return generalResponse(res, null, message, code, statusCode);
  }
};

export const setup2FAController = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();
    const { method, phoneNumber } = req.body;

    if (!method) {
      return generalResponse(res, null, "Method is not provided", "error", 400);
    }

    const userId = req.user?.id;

    if (method === "totp") {
      const result = await setupMFA({ userId }, transaction);
      return generalResponse(
        res,
        result,
        "MFA created successfully",
        "success",
        200
      );
    }

    if (method === "sms") {
      const result = await setupPhoneMFA({ userId, phoneNumber }, transaction);
      return generalResponse(res, result, "OTP sent via SMS", "success", 200);
    }

    return generalResponse(res, null, "Invalid 2FA method", "error", 400);
  } catch (error: any) {
    console.error("2FA setup failed:", error);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Failed to setup 2FA";
    const code = error.code || "INTERNAL_SERVER_ERROR";

    return generalResponse(res, null, message, code, statusCode);
  }
};

export const verify2FAController = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();
    const { method, code } = req.body;

    if (!method) {
      return generalResponse(res, null, "Method is not provided", "error", 400);
    }

    const userId = req.user?.id;

    if (method === "totp") {
      const result = await verifyMFA({ userId, code }, transaction);
      await transaction.commit();
      return generalResponse(
        res,
        result,
        "MFA verified successfully",
        "success",
        200
      );
    }

    if (method === "sms") {
      const result = await verifyPhoneMFA({ userId, code }, transaction);

      return generalResponse(
        res,
        result,
        "MFA verified successfully",
        "success",
        200
      );
    }

    return generalResponse(res, null, "Invalid 2FA method", "error", 400);
  } catch (error: any) {
    console.error("2FA verification failed:", error);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Failed to verification 2FA";
    const code = error.code || "INTERNAL_SERVER_ERROR";

    return generalResponse(res, null, message, code, statusCode);
  }
};

export const loginController = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();
    const { email } = req.body;

    if (!email) {
      return generalResponse(res, null, "Email is not provided", "error", 400);
    }

    const result = await loginUser(
      {
        email,
      },
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      {
        success: result.success,
        method: result.method,
      },
      result.method === "sms"
        ? "OTP Sent successfully. Please check your phone for verification code."
        : "Check your authenticator app for verification code",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error in Login Controller:", error);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Login Error";
    const code = error.code || "INTERNAL_SERVER_ERROR";

    return generalResponse(res, null, message, code, statusCode);
  }
};

export const verifyLoginContoller = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();
    const { email, otp } = req.body;

    if (!email || !otp) {
      return generalResponse(
        res,
        null,
        "Email or OTP is not provided",
        "error",
        400
      );
    }

    const result = await verifyLoginUser(
      {
        email,
        code: otp,
      },
      transaction
    );

    const userRole = await getUserRole(result.user.id);
    const token = generateAccessToken({
      id: result.user.id,
      email: email,
      role: userRole.length > 0 ? userRole[0].key : undefined,
      access_status: result.user.access_status,
      is_onboard: result.user.is_onboard,
    });

    // Count users with role "customer" and access_status: false
    const waitListUserCount = await db.User.count({
      include: [
        {
          model: db.Role,
          as: "roles",
          where: { key: "customer" },
          through: { attributes: [] },
          required: true
        }
      ],
      where: { access_status: false }
    });

    await transaction.commit();

    return generalResponse(
      res,
      { ...result, token: token, waitListUserCount: waitListUserCount },
      "Login success",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error in Login Controller:", error);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Login Error";
    const code = error.code || "INTERNAL_SERVER_ERROR";

    return generalResponse(res, null, message, code, statusCode);
  }
};

export const logoutController = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();
    res.clearCookie("token", {
      httpOnly: true,
      secure: false, // Set true only in production with HTTPS
      sameSite: "lax",
      path: "/",
    });

    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (token) {
      await logoutUser({ token }, transaction);
    }

    await transaction.commit();

    return generalResponse(
      res,
      {
        success: true,
      },
      "Log out successful",
      "success",
      204
    );
  } catch (error: any) {
    console.error("Error in Logout Controller:", error);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Logout Error";
    const code = error.code || "INTERNAL_SERVER_ERROR";

    return generalResponse(res, null, message, code, statusCode);
  }
};

export const generateAdminLoginToken = async (req: Request, res: Response) => {
  try {
    const transaction = await db.sequelize.transaction();

    const token = generateAccessToken({
      id: "admin_user",
      email: "admin@oliva.com",
      access_status: true
    });

    await transaction.commit();

    return generalResponse(
      res,
      { token: token },
      "Token success",
      "success",
      200
    );
  } catch (error: any) {
    return generalResponse(res, null, "Generate Token failed", "error", 400);
  }
};

export const updateTokenController = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return generalResponse(res, null, "Token is required", "error", 400);
    }

    const newToken = await refreshToken(token);

    return generalResponse(
      res,
      {
        access_token: newToken.access_token,
        token_type: newToken.token_type,
        expires_in: newToken.expires_in,
        is_onboard: newToken.is_onboard,
      },
      "Token refreshed successfully",
      "success",
      200
    );
  } catch (error: any) {
    console.error("Error in updateToken Controller:", error);
    const statusCode = error.statusCode || 401;
    const message = error.message || "Token refresh failed";
    const code = error.code || "TOKEN_REFRESH_FAILED";

    return generalResponse(res, null, message, code, statusCode);
  }
};

