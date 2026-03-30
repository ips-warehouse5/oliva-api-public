import { DataTypes, Sequelize } from "sequelize";

export type ProductFeeDefaultAttributes = {
  id: string;
  lender_product_id: string;
  fee_code: string;
  calc_method: "flat" | "percent" | "formula";
  amount_value?: number | null;
  formula_expr?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const ProductFeeDefault = sequelize.define(
    "ProductFeeDefault",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      lender_product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "lender_products",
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
      calc_method: {
        type: DataTypes.ENUM("flat", "percent", "formula"),
        allowNull: false,
      },
      amount_value: {
        type: DataTypes.DECIMAL(18, 4),
        allowNull: true,
      },
      formula_expr: {
        type: DataTypes.TEXT,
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
      modelName: "ProductFeeDefault",
      tableName: "product_fee_defaults",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ProductFeeDefault as any).modelName = "ProductFeeDefault";
  (ProductFeeDefault as any).associate = (models: any) => {
    ProductFeeDefault.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lender_products",
    });
    ProductFeeDefault.belongsTo(models.ProductFeeKind, {
      foreignKey: "fee_code",
      as: "fee_kind",
    });
  };

  return ProductFeeDefault;
};
