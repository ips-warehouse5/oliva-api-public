import { DataTypes, Sequelize } from "sequelize";

export type KycVerificationAttributes = {
  id: string;
  user_id: string;
  provider: string;
  provider_ref?: string | null;
  status: "in_progress" | "passed" | "failed" | "expired" | "canceled";
  started_at: Date;
  completed_at?: Date | null;
  expires_at?: Date | null;
  attempt_year: number;
  attempt_seq: number;
  failure_reason?: string | null;
  raw_result_json?: any | null;
  user_agent?: string | null;
  ip_address?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const KycVerification = sequelize.define(
    "KycVerification",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      provider: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "idenfy",
        comment: "KYC provider name (e.g., idenfy, onfido)",
      },
      provider_ref: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Provider session ID or order ID",
      },
      status: {
        type: DataTypes.ENUM(
          "in_progress",
          "passed",
          "failed",
          "expired",
          "canceled"
        ),
        allowNull: false,
        defaultValue: "in_progress",
      },
      started_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "Auto-set to started_at + 3 years on completion",
      },
      attempt_year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: "Year of attempt (YYYY) for renewal limits",
      },
      attempt_seq: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        comment: "Sequence number within the year",
      },
      failure_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      raw_result_json: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: "Minimal provider payload for debugging",
      },
      user_agent: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Device/browser used for KYC",
      },
      ip_address: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "IP address at KYC initiation",
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
    },
    {
      modelName: "KycVerification",
      tableName: "kyc_verifications",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["user_id"],
          name: "idx_kyc_verifications_user_id",
        },
        {
          fields: ["provider_ref"],
          name: "idx_kyc_verifications_provider_ref",
        },
        {
          fields: ["status"],
          name: "idx_kyc_verifications_status",
        },
        {
          unique: true,
          fields: ["user_id", "attempt_year", "attempt_seq"],
          name: "uniq_kyc_user_year_seq",
          where: {
            deleted_at: null,
          },
        },
      ],
    }
  );

  (KycVerification as any).modelName = "KycVerification";

  (KycVerification as any).associate = (models: any) => {
    KycVerification.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    KycVerification.hasMany(models.KycComponent, {
      foreignKey: "kyc_id",
      as: "components",
    });

    KycVerification.hasMany(models.KycWebhookEvent, {
      foreignKey: "kyc_id",
      as: "webhook_events",
    });
  };

  return KycVerification;
};
