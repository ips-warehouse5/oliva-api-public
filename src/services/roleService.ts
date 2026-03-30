    import { Transaction } from "sequelize";
import { db } from "../models";
import { createError } from "../helpers/common";

const { Role, UserRole } = db;

export const assignDefaultCustomerRole = async (
  userId: string,
  transaction?: Transaction
) => {
  try {
    // Find the customer role
    const customerRole = await Role.findOne({
      where: { key: "customer" },
      transaction,
    });

    if (!customerRole) {
      throw createError("Default customer role not found", "ROLE_NOT_FOUND", 500);
    }

    // Assign the role to the user
    await UserRole.create(
      {
        user_id: userId,
        role_id: customerRole.id,
      },
      { transaction }
    );

    return true;
  } catch (error) {
    console.error("Error in assignDefaultCustomerRole:", error);
    throw error;
  }
};

export const getUserRole = async (userId: string) => {
  try {
    const user = await db.User.findOne({
      where: { id: userId },
      include: [
        {
          model: Role,
          as: "roles",
          through: { attributes: [] }, // Excludes junction table attributes
        },
      ],
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    return user.roles || [];
  } catch (error) {
    console.error("Error in getUserRole:", error);
    throw error;
  }
};