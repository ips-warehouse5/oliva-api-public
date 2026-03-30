import { DataTypes, Sequelize } from "sequelize";

export type ProductComparisonItemAttributes = {
  id: string;
  comparison_id: string;
  lender_product_id: string;
  initial_rate_pct: number;
  monthly_emi: number;
  bank_fee_pct?: number | null;
  total_upfront_cost: number;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const ProductComparisonItem = sequelize.define(
    "ProductComparisonItem",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      comparison_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "product_comparisons",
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
      initial_rate_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: false,
      },
      monthly_emi: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
      },
      bank_fee_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      total_upfront_cost: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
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
      modelName: "ProductComparisonItem",
      tableName: "product_comparison_items",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ProductComparisonItem as any).modelName = "ProductComparisonItem";
  (ProductComparisonItem as any).associate = (models: any) => {
    ProductComparisonItem.belongsTo(models.ProductComparison, {
      foreignKey: "comparison_id",
      as: "comparison",
    });
    ProductComparisonItem.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lender_products",
    });
    ProductComparisonItem.hasMany(models.ComparisonFeeBreakdown, {
      foreignKey: "comparison_item_id",
      as: "fee_breakdown",
    });
  };

  return ProductComparisonItem;
};
