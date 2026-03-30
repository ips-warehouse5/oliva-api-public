import { DataTypes, Sequelize } from "sequelize";

export type FinancingRecoItemAttributes = {
  id: string;
  reco_id: string;
  lender_product_id: string;
  required_cash_day_one: number;
  est_monthly_payment: number;
  initial_rate_pct: number;
  payload_json?: any;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const FinancingRecoItem = sequelize.define(
    "FinancingRecoItem",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      reco_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "financing_recommendations",
          key: "id",
        },
      },
      lender_product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "lender_products",
          key: "id",
        },
      },
      required_cash_day_one: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
      },
      est_monthly_payment: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
      },
      initial_rate_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: false,
      },
      payload_json: {
        type: DataTypes.JSONB,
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
      modelName: "FinancingRecoItem",
      tableName: "financing_reco_items",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (FinancingRecoItem as any).modelName = "FinancingRecoItem";
  (FinancingRecoItem as any).associate = (models: any) => {
    FinancingRecoItem.belongsTo(models.FinancingRecommendation, {
      foreignKey: "reco_id",
      as: "recommendation",
    });
    FinancingRecoItem.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lender_products",
    });
  };

  return FinancingRecoItem;
};
