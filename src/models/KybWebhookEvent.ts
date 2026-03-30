import { DataTypes, Sequelize } from "sequelize";

export type KybWebhookEventAttributes = {
  id: string;
  kyb_id?: string | null;
  provider: string;
  event_type: string;
  payload_json: any;
  received_at: Date;
  processed_at?: Date | null;
  created_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const KybWebhookEvent = sequelize.define(
    "KybWebhookEvent",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      kyb_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "kyb_verifications",
          key: "id",
        },
        comment: "Nullable until matched with verification record",
      },
      provider: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "comply_advantage, refinitiv, etc.",
      },
      event_type: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "business.verified, ubo.screened, etc.",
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
      modelName: "KybWebhookEvent",
      tableName: "kyb_webhook_events",
      timestamps: false,
      createdAt: "created_at",
      indexes: [
        {
          fields: ["kyb_id"],
          name: "idx_kyb_webhook_events_kyb_id",
        },
        {
          fields: ["provider"],
          name: "idx_kyb_webhook_events_provider",
        },
        {
          fields: ["event_type"],
          name: "idx_kyb_webhook_events_event_type",
        },
        {
          fields: ["received_at"],
          name: "idx_kyb_webhook_events_received_at",
        },
      ],
    }
  );

  (KybWebhookEvent as any).modelName = "KybWebhookEvent";

  (KybWebhookEvent as any).associate = (models: any) => {
    KybWebhookEvent.belongsTo(models.KybVerification, {
      foreignKey: "kyb_id",
      as: "verification",
    });
  };

  return KybWebhookEvent;
};
