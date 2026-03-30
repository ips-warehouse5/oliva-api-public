import { DataTypes, Sequelize } from "sequelize";

export type LenderProductsAttributes = {
  id: string;
  lender_id: string;
  financing_type_id?: string | null;
  product_code?: string | null;
  // term_months removed
  rate_type: string;
  headline_range_min_pct?: number | null;
  headline_range_max_pct?: number | null;
  min_downpayment_pct?: number | null;
  max_ltv_pct?: number | null;
  early_settlement_rules?: any | null;

  // NEW nullable fields
  employment_allowed?: any | null;  // JSONB
  tenor_min?: number | null;        // integer
  tenor_max?: number | null;        // integer
  fees?: any | null;                // JSONB
  label_key?: string | null;        // string
  notes_key?: string | null;        // string
  availability_state?: string | null; // string (use ENUM later if you prefer)

  is_active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let LenderProducts = sequelize.define(
    "LenderProducts",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      lender_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "lenders",
          key: "id",
        },
      },
      financing_type_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "financing_types",
          key: "id",
        },
      },
      product_code: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      rate_type: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      headline_range_min_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      headline_range_max_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      min_downpayment_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      max_ltv_pct: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      early_settlement_rules: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      employment_allowed: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      tenor_min: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      tenor_max: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      fees: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      label_key: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      notes_key: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      availability_state: {
        type: DataTypes.TEXT, // switch to ENUM if you have strict states
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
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
      modelName: "LenderProducts",
      tableName: "lender_products",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          unique: true,
          fields: ["lender_id", "product_code"],
          where: {
            lender_id: { [require("sequelize").Op.ne]: null },
            product_code: { [require("sequelize").Op.ne]: null },
          },
        },
        { fields: ["lender_id"] },
        { fields: ["financing_type_id"] },
        { fields: ["deleted_at"] },
      ],
    }
  );

  (LenderProducts as any).modelName = "LenderProducts";

  (LenderProducts as any).associate = (models: any) => {
    LenderProducts.belongsTo(models.Lenders, {
      foreignKey: "lender_id",
      as: "lender",
    });

    LenderProducts.belongsTo(models.FinancingTypes, {
      foreignKey: "financing_type_id",
      as: "financing_type",
    });

    LenderProducts.hasMany(models.LenderProductsLang, {
      foreignKey: "lender_product_id",
      as: "translations",
    });

    LenderProducts.hasMany(models.LenderProductCityAvailability, {
      foreignKey: "lender_product_id",
      as: "cityAvailability",
    });

    LenderProducts.hasMany(models.FinancingApplications, {
      foreignKey: "lender_product_id",
      as: "applications",
    });
  };

  return LenderProducts;
};
