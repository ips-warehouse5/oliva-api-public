import { DataTypes, Sequelize, Model } from "sequelize";

export type UserOTPAttributes = {
  id: string;
  user_id: string;
  otp: string;
  type: "email" | "phone";
  expires_at: Date;
  is_used?: boolean;
  created_at?: Date;
  updated_at?: Date;
};

module.exports = (sequelize: Sequelize) => {
  class UserOTP extends Model<UserOTPAttributes> implements UserOTPAttributes {
    declare id: string;
    declare user_id: string;
    declare otp: string;
    declare type: "email" | "phone";
    declare expires_at: Date;
    declare is_used: boolean;
    declare created_at: Date;
    declare updated_at: Date;
  }

  UserOTP.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      otp: {
        type: DataTypes.STRING(6),
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM("email", "phone"),
        allowNull: false,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      is_used: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "UserOTP",
      tableName: "user_otps",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
    }
  );

  (UserOTP as any).modelName = "UserOTP";

  (UserOTP as any).associate = (models: any) => {
    // Example associations:
    // User.hasOne(models.Profile, { foreignKey: "user_id" });
    // User.hasMany(models.AuthEvent, { foreignKey: "user_id" });
    // User.hasOne(models.Mfa, { foreignKey: "user_id" });
  };

  return UserOTP;
};
