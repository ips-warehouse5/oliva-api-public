import { DataTypes, Sequelize } from "sequelize";

export type OrderAttributes = {
  id: string;
  closing_process_id?: string | null;
  buyer_id: string;
  items: any;
  subtotal: number;
  total: number;
  currency: string;
  metadata?: object | null;
  idempotency_key?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const Order = sequelize.define(
    "Order",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      closing_process_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      buyer_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      items: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      subtotal: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0,
      },
      total: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0,
      },
      currency: {
        type: DataTypes.STRING(8),
        allowNull: false,
        defaultValue: "INR",
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      idempotency_key: {
        type: DataTypes.STRING(128),
        allowNull: true,
        unique: true,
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
      modelName: "Order",
      tableName: "orders",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      indexes: [
        { fields: ["closing_process_id"] },
        { fields: ["buyer_id"] },
        { fields: ["idempotency_key"], unique: true },
      ],
    }
  );

  (Order as any).modelName = "Order";

  (Order as any).associate = (models: any) => {
    if (models.ClosingProcess) {
      Order.belongsTo(models.ClosingProcess, {
        foreignKey: "closing_process_id",
        as: "closingProcess",
      });
    }
    if (models.User) {
      Order.belongsTo(models.User, {
        foreignKey: "buyer_id",
        as: "buyer",
      });
    }
  };

  return Order;
};
