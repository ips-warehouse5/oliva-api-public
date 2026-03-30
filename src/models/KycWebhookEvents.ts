import { DataTypes, Sequelize } from "sequelize";

export type KycWebhookEventAttributes = {
  id: string;
  kyc_id?: string | null;
  provider: string;
  event_type: string;
  payload_json: any;
  received_at: Date;
  processed_at?: Date | null;
  created_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const KycWebhookEvent = sequelize.define(
    "KycWebhookEvent",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      kyc_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
        comment: "Nullable until matched with verification record",
      },
      provider: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "idenfy, onfido, etc.",
      },
      event_type: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "verification.completed, verification.failed, etc.",
      },
      payload_json: {
        type: DataTypes.JSONB,
        allowNull: false,
        comment: "Raw webhook payload for audit",
      },
      received_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      processed_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "When webhook was successfully processed",
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      modelName: "KycWebhookEvent",
      tableName: "kyc_webhook_events",
      timestamps: false,
      createdAt: "created_at",
      indexes: [
        {
          fields: ["kyc_id"],
          name: "idx_kyc_webhook_events_kyc_id",
        },
        {
          fields: ["provider"],
          name: "idx_kyc_webhook_events_provider",
        },
        {
          fields: ["event_type"],
          name: "idx_kyc_webhook_events_event_type",
        },
        {
          fields: ["received_at"],
          name: "idx_kyc_webhook_events_received_at",
        },
        {
          fields: ["processed_at"],
          name: "idx_kyc_webhook_events_processed_at",
        },
      ],
    }
  );

  (KycWebhookEvent as any).modelName = "KycWebhookEvent";

  (KycWebhookEvent as any).associate = (models: any) => {
    KycWebhookEvent.belongsTo(models.KycVerification, {
      foreignKey: "kyc_id",
      as: "verification",
    });
  };

  return KycWebhookEvent;
};
