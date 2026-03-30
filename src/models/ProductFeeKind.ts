import { DataTypes, Sequelize } from "sequelize";

export type ProductFeeKindAttributes = {
  code: string;
  display_name: string;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const ProductFeeKind = sequelize.define(
    "ProductFeeKind",
    {
      code: {
        type: DataTypes.STRING(50), //oliva_fee, land_dept_fee, registry_recording
        primaryKey: true,
        allowNull: false,
      },
      display_name: {
        type: DataTypes.STRING(255), // Oliva Fee, Land Department Fee, Registry Recording
        allowNull: false,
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
      deleted_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
    },
    {
      modelName: "ProductFeeKind",
      tableName: "product_fee_kinds",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ProductFeeKind as any).modelName = "ProductFeeKind";
  (ProductFeeKind as any).associate = (models: any) => {
    ProductFeeKind.hasMany(models.ProductFeeDefault, {
      foreignKey: "fee_code",
      as: "fee_defaults",
    });
    ProductFeeKind.hasMany(models.LocationFeeRule, {
      foreignKey: "fee_code",
      as: "location_fee_rules",
    });
    ProductFeeKind.hasMany(models.ComparisonFeeBreakdown, {
      foreignKey: "fee_code",
      as: "comparison_breakdowns",
    });
    ProductFeeKind.hasMany(models.ProductFeeKindLang, {
      foreignKey: "fee_code",
      as: "translations",
    });
  };

  return ProductFeeKind;
};
