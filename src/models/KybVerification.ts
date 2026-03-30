import { DataTypes, Sequelize } from "sequelize";

export type KybVerificationAttributes = {
  id: string;
  user_id: string;
  company_name: string;
  registration_number: string;
  registration_country: string;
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
  const KybVerification = sequelize.define(
    "KybVerification",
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
        comment: "User/representative who initiated KYB",
      },
      company_name: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "Legal company name",
      },
      registration_number: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "Company registration/license number",
      },
      registration_country: {
        type: DataTypes.STRING(3),
        allowNull: false,
        comment: "ISO country code of incorporation",
      },
      provider: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "comply_advantage",
        comment: "KYB provider (comply_advantage, refinitiv, etc.)",
      },
      provider_ref: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Provider verification ID",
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
        comment: "Provider payload for debugging",
      },
      user_agent: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      ip_address: {
        type: DataTypes.INET,
        allowNull: true,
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
      modelName: "KybVerification",
      tableName: "kyb_verifications",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["user_id"],
          name: "idx_kyb_verifications_user_id",
        },
        {
          fields: ["registration_number"],
          name: "idx_kyb_verifications_reg_number",
        },
        {
          fields: ["status"],
          name: "idx_kyb_verifications_status",
        },
        {
          unique: true,
          fields: ["user_id", "attempt_year", "attempt_seq"],
          name: "uniq_kyb_user_year_seq",
          where: {
            deleted_at: null,
          },
        },
      ],
    }
  );

  (KybVerification as any).modelName = "KybVerification";

  (KybVerification as any).associate = (models: any) => {
    KybVerification.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    KybVerification.hasMany(models.KybComponent, {
      foreignKey: "kyb_id",
      as: "components",
    });

    KybVerification.hasMany(models.KybWebhookEvent, {
      foreignKey: "kyb_id",
      as: "webhook_events",
    });

    KybVerification.hasMany(models.BeneficialOwner, {
      foreignKey: "kyb_id",
      as: "beneficial_owners",
    });
  };

  return KybVerification;
};
