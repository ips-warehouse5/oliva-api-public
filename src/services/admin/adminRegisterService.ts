import { createError, generateOTP, hashPassword, comparePassword } from "@/helpers/common";
import { Transaction } from "sequelize";
import { db } from "@/models";
import { createUser, findOneUser } from "@/repositories/UserRepository";
import { generateAccessToken } from "../jwtService";
import { getUserRole } from "@/services/roleService";

const { User } = db;

export const registerAdmin = async (
  userData: {
    email: string;
    password: string;
  },
  transaction: Transaction
) => {
  try {
    const { email, password } = userData;

    // Validate input data
    if (!email || !password) {
      throw createError(
        "Email and password are required",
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
      throw createError(
        "Admin with this email already exists",
        "USER_EXISTS",
        409
      );
    }

    // Create user within transaction
    const newUser = await createUser(
      {
        email,
        password: await hashPassword(password),
        status: "active",
      },
      { transaction }
    );

    // Access the actual data values instead of the shadowed properties
    const userId = newUser.dataValues?.id || newUser.getDataValue("id");

    if (!newUser || !userId) {
      throw createError(
        "Failed to create Admin account",
        "USER_CREATION_FAILED",
        500
      );
    }

    return {
      user: {
        id: userId,
        email: newUser.dataValues?.email || newUser.getDataValue("email"),
      },
      message:
        "Admin registered successfully.",
    };
  } catch (error) {
    console.log("error", error);
    console.error("Error in signupUser service:", error);
    throw error;
  }
};

export const loginAdmin = async (
  loginData: {
    email: string;
    password: string;
  },
  transaction: Transaction
) => {
  try {
    const { email, password } = loginData;

    // Validate input data
    if (!email || !password) {
      throw createError(
        "Email and password are required",
        "MISSING_FIELDS",
        400
      );
    }

    // Find user by email
    const user = await findOneUser({
      where: { email: email, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError(
        "User not found",
        "USER_NOT_FOUND",
        404
      );
    }

    // Check password using comparePassword from common helpers
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw createError(
        "Invalid password",
        "INVALID_PASSWORD",
        401
      );
    }

    const userRole = await getUserRole(user.id);
    // Generate JWT token
    const tokenResponse = generateAccessToken({
      id: user.id,
      email: user.email,
      role: userRole.length > 0 ? userRole[0].key : undefined,
      access_status: user.access_status ?? true,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
      },
      token: tokenResponse.access_token,
      message: "Login successful",
    };
  } catch (error) {
    console.error("Error in loginUser service:", error);
    throw error;
  }
};