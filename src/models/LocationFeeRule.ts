import { DataTypes, Sequelize } from "sequelize";

export type LocationFeeRuleAttributes = {
  id: string;
  financing_type_id?: string | null;
  lender_product_id?: string;
  fee_code: string;
  city_id: string;
  calc_method: "flat" | "percent" | "formula";
  percentage_rate?: number | null;
  fixed_amount?: number | null;
  formula_expr?: string | null;
  currency?: string;
  is_active?: boolean;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const LocationFeeRule = sequelize.define(
    "LocationFeeRule",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      financing_type_id: {
        type: DataTypes.UUID,
        allowNull: true, // allow lender OR type
        references: { model: "financing_types", key: "id" },
      },
      lender_product_id: {
        type: DataTypes.UUID,
        allowNull: true,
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
      city_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "cities",
          key: "id",
        },
      },
      calc_method: {
        type: DataTypes.ENUM("flat", "percent", "formula"),
        allowNull: false,
      },
      percentage_rate: {
        type: DataTypes.DECIMAL(6, 4),
        allowNull: true,
      },
      fixed_amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: true,
      },
      formula_expr: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      currency: {
        type: DataTypes.STRING(3),
        defaultValue: "AED",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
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
      modelName: "LocationFeeRule",
      tableName: "location_fee_rules",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (LocationFeeRule as any).modelName = "LocationFeeRule";
  (LocationFeeRule as any).associate = (models: any) => {
    LocationFeeRule.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lender_products",
    });
    LocationFeeRule.belongsTo(models.FinancingTypes, {
      foreignKey: "financing_type_id",
      as: "financing_type",
    });
    LocationFeeRule.belongsTo(models.ProductFeeKind, {
      foreignKey: "fee_code",
      as: "fee_kind",
    });
    LocationFeeRule.belongsTo(models.City, {
      foreignKey: "city_id",
      as: "city",
    });
  };

  return LocationFeeRule;
};
