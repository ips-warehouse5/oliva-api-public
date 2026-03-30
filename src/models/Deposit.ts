import { DataTypes, Sequelize } from "sequelize";

export type DepositAttributes = {
  id: string;
  closing_process_id: string;
  amount: string;
  currency?: string;
  status?: string;
  payment_reference?: string | null;
  provider_meta?: object | null;
  due_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const Deposit = sequelize.define(
    "Deposit",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      closing_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(8),
        allowNull: false,
        defaultValue: "USD",
      },
      status: {
        type: DataTypes.ENUM(
          "AWAITING_PAYMENT",
          "PROCESSING",
          "CONFIRMED",
          "OVERDUE",
          "REFUNDED"
        ),
        allowNull: false,
        defaultValue: "AWAITING_PAYMENT",
      },
      payment_reference: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      provider_meta: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      due_at: {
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
      modelName: "Deposit",
      tableName: "deposits",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      indexes: [
        { fields: ["closing_process_id"] },
        { fields: ["status"] },
        { fields: ["due_at"] },
      ],
    }
  );

  (Deposit as any).modelName = "Deposit";

  (Deposit as any).associate = (models: any) => {
    Deposit.belongsTo(models.ClosingProcess, {
      foreignKey: "closing_process_id",
      as: "closingProcess",
    });
    Deposit.hasMany(models.PaymentSession, {
      foreignKey: "deposit_id",
      as: "paymentSessions",
    });
  };

  return Deposit;
};
