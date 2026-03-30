import { DataTypes, Sequelize } from "sequelize";

export type PaymentSessionAttributes = {
  id: string;
  deposit_id: string;
  provider: string;
  session_payload?: object | null;
  status?: string | null;
  expires_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const PaymentSession = sequelize.define(
    "PaymentSession",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      deposit_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      provider: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      session_payload: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(64),
        allowNull: true,
      },
      expires_at: {
        type: DataTypes.DATE,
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
    },
    {
      modelName: "PaymentSession",
      tableName: "payment_sessions",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      indexes: [{ fields: ["deposit_id"] }, { fields: ["provider"] }],
    }
  );

  (PaymentSession as any).modelName = "PaymentSession";

  (PaymentSession as any).associate = (models: any) => {
    PaymentSession.belongsTo(models.Deposit, {
      foreignKey: "deposit_id",
      as: "deposit",
    });
  };

  return PaymentSession;
};
