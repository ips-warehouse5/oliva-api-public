import { DataTypes, Sequelize } from "sequelize";

export type ProductComparisonAttributes = {
  id: string;
  user_id: string;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const ProductComparison = sequelize.define(
    "ProductComparison",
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
      modelName: "ProductComparison",
      tableName: "product_comparisons",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ProductComparison as any).modelName = "ProductComparison";
  (ProductComparison as any).associate = (models: any) => {
    ProductComparison.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
    ProductComparison.hasMany(models.ProductComparisonItem, {
      foreignKey: "comparison_id",
      as: "items",
    });
  };

  return ProductComparison;
};
