import { DataTypes, Sequelize } from "sequelize";

export type ComparisonFeeBreakdownAttributes = {
  id: string;
  comparison_item_id: string;
  fee_code: string;
  amount_value: number;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const ComparisonFeeBreakdown = sequelize.define(
    "ComparisonFeeBreakdown",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      comparison_item_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "product_comparison_items",
          key: "id",
        },
      },
      fee_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        references: {
          model: "product_fee_kinds",
          key: "code",
        },
      },
      amount_value: {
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
      modelName: "ComparisonFeeBreakdown",
      tableName: "comparison_fee_breakdown",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ComparisonFeeBreakdown as any).modelName = "ComparisonFeeBreakdown";
  (ComparisonFeeBreakdown as any).associate = (models: any) => {
    ComparisonFeeBreakdown.belongsTo(models.ProductComparisonItem, {
      foreignKey: "comparison_item_id",
      as: "comparison_item",
    });
    ComparisonFeeBreakdown.belongsTo(models.ProductFeeKind, {
      foreignKey: "fee_code",
      as: "fee_kind",
    });
  };

  return ComparisonFeeBreakdown;
};
