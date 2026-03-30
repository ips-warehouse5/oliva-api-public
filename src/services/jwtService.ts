import jwt from "jsonwebtoken";
import envs from "../utils/envConfig";
import { createError } from "../helpers/common";
import { findOneTokenBlacklist } from "@/repositories/TokenBlacklistRepository";
import { db } from "@/models";

interface JWTPayload {
  access_status: boolean;
  id: string;
  email: string;
  role?: string;
  is_onboard?: boolean;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  is_onboard: boolean;
}

export const generateAccessToken = (payload: JWTPayload): TokenResponse => {
  try {
    if (!envs.JWT_SECRET) {
      throw createError(
        "JWT_SECRET is not configured",
        "MISSING_JWT_SECRET",
        500
      );
    }

    const expiresIn = 24 * 60 * 60; // 24 hours in seconds

    const access_token = jwt.sign(
      {
        id: payload.id,
        email: payload.email,
        role: payload.role,
        type: "access",
        access_status: payload.access_status,
        is_onboard: payload.is_onboard,
      },
      envs.JWT_SECRET,
      {
        expiresIn,
        issuer: "Oliva-Ai-api",
        audience: "Oliva-Ai-app",
      }
    );

    return {
      access_token,
      token_type: "Bearer",
      expires_in: expiresIn,
      is_onboard: payload.is_onboard,
    };
  } catch (error) {
    console.error("Error generating JWT token:", error);
    throw createError(
      "Failed to generate access token",
      "TOKEN_GENERATION_FAILED",
      500
    );
  }
};

export const refreshToken = async (oldToken: string): Promise<TokenResponse> => {
  try {
    if (!envs.JWT_SECRET) {
      throw createError(
        "JWT_SECRET is not configured",
        "MISSING_JWT_SECRET",
        500
      );
    }

    const decoded = jwt.decode(oldToken) as any;
    // Generate a new token with the same payload
    const { User } = db;
    console.log(User);
    let newUser = await User.findOne({ where: { id: decoded.id } });
    const payload: JWTPayload = {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      access_status: newUser.access_status,
      is_onboard: newUser.is_onboard,
    };

    return generateAccessToken(payload);
  } catch (error: any) {
    console.error("Error refreshing JWT token:", error);

    if (error.name === "TokenExpiredError") {
      throw createError("Token has expired", "TOKEN_EXPIRED", 401);
    } else if (error.name === "JsonWebTokenError") {
      throw createError("Invalid token", "INVALID_TOKEN", 401);
    }

    throw createError(
      "Token refresh failed",
      "TOKEN_REFRESH_FAILED",
      401
    );
  }
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    if (!envs.JWT_SECRET) {
      throw createError(
        "JWT_SECRET is not configured",
        "MISSING_JWT_SECRET",
        500
      );
    }

    const decoded = jwt.verify(token, envs.JWT_SECRET, {
      issuer: "Oliva-Ai-api",
      audience: "Oliva-Ai-app",
    }) as any;

    if (decoded.type !== "access") {
      throw createError("Invalid token type", "INVALID_TOKEN_TYPE", 401);
    }

    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      access_status: decoded.access_status,
    };
  } catch (error: any) {
    console.error("Error verifying JWT token:", error);

    if (error.name === "TokenExpiredError") {
      throw createError("Token has expired", "TOKEN_EXPIRED", 401);
    } else if (error.name === "JsonWebTokenError") {
      throw createError("Invalid token", "INVALID_TOKEN", 401);
    }

    throw createError(
      "Token verification failed",
      "TOKEN_VERIFICATION_FAILED",
      401
    );
  }
};

export const extractTokenFromHeader = (authHeader: string): string => {
  if (!authHeader) {
    throw createError(
      "Authorization header is required",
      "MISSING_AUTH_HEADER",
      401
    );
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    throw createError(
      "Invalid authorization header format. Expected: Bearer <token>",
      "INVALID_AUTH_HEADER_FORMAT",
      401
    );
  }

  return parts[1];
};

export const validateBlacklistToken = async (authHeader: string) => {
  if (!authHeader) {
    throw createError(
      "Authorization header is required",
      "MISSING_AUTH_HEADER",
      401
    );
  }

  const tokenBlacklist = await findOneTokenBlacklist({
    where: { token: authHeader },
  });

  return { tokenBlacklist };
};
