import { DataTypes, Sequelize } from "sequelize";

export type UserKybStatusAttributes = {
  user_id: string;
  status: "never" | "in_progress" | "passed" | "failed" | "expired";
  last_kyb_id?: string | null;
  passed_at?: Date | null;
  expires_at?: Date | null;
  renewals_this_year: number;
  last_check_at?: Date | null;
  company_name?: string | null;
  registration_number?: string | null;
  updated_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const UserKybStatus = sequelize.define(
    "UserKybStatus",
    {
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        comment: "1:1 relationship with users table",
      },
      status: {
        type: DataTypes.ENUM(
          "never",
          "in_progress",
          "passed",
          "failed",
          "expired"
        ),
        allowNull: false,
        defaultValue: "never",
        comment: "Denormalized current KYB status for fast gating",
      },
      last_kyb_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "kyb_verifications",
          key: "id",
        },
        comment: "Most recent KYB verification attempt",
      },
      passed_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "When KYB was last successfully completed",
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "3-year expiry from passed_at",
      },
      renewals_this_year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: "Number of KYB renewals in current calendar year",
      },
      last_check_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "Last time status was verified",
      },
      company_name: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Cached company name for quick reference",
      },
      registration_number: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Cached registration number",
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      modelName: "UserKybStatus",
      tableName: "user_kyb_status",
      timestamps: false,
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ["status"],
          name: "idx_user_kyb_status_status",
        },
        {
          fields: ["expires_at"],
          name: "idx_user_kyb_status_expires_at",
        },
      ],
    }
  );

  (UserKybStatus as any).modelName = "UserKybStatus";

  (UserKybStatus as any).associate = (models: any) => {
    UserKybStatus.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    UserKybStatus.belongsTo(models.KybVerification, {
      foreignKey: "last_kyb_id",
      as: "last_verification",
    });
  };

  return UserKybStatus;
};
