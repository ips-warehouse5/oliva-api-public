// models/DownPaymentRule.ts
import { DataTypes, Sequelize } from "sequelize";

export type DownPaymentRuleAttributes = {
  id: string;
  financing_type_id?: string | null;
  lender_product_id?: string | null;
  country_id: string;
  city_id?: string | null;
  residence_status_code: string;
  base_percentage: number;
  price_threshold?: number | null;
  additional_percentage_over_threshold?: number | null;
  property_count_threshold?: number | null;
  additional_percentage_for_multiple?: number | null;
  is_active?: boolean;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const DownPaymentRule = sequelize.define(
    "DownPaymentRule",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      lender_product_id: {
        type: DataTypes.UUID,
        allowNull: true, // allow lender OR type
        references: { model: "lender_products", key: "id" },
      },
      financing_type_id: {
        type: DataTypes.UUID,
        allowNull: true, // allow lender OR type
        references: { model: "financing_types", key: "id" },
      },
      country_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "countries", key: "id" },
      },
      city_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "cities", key: "id" },
        comment: "Null means country-level rule",
      },
      residence_status_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        // FK defined in migration; association below
      },
      base_percentage: { type: DataTypes.DECIMAL(6, 3), allowNull: false },
      price_threshold: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      additional_percentage_over_threshold: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      property_count_threshold: { type: DataTypes.INTEGER, allowNull: true },
      additional_percentage_for_multiple: {
        type: DataTypes.DECIMAL(6, 3),
        allowNull: true,
      },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "DownPaymentRule",
      tableName: "down_payment_rules",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (DownPaymentRule as any).associate = (models: any) => {
    DownPaymentRule.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lender_product",
    });
    DownPaymentRule.belongsTo(models.FinancingTypes, {
      foreignKey: "financing_type_id",
      as: "financing_type",
    });
    DownPaymentRule.belongsTo(models.Country, {
      foreignKey: "country_id",
      targetKey: "id",
      as: "country",
    });
    DownPaymentRule.belongsTo(models.City, {
      foreignKey: "city_id",
      as: "city",
    });
    DownPaymentRule.belongsTo(models.ResidenceStatus, {
      foreignKey: "residence_status_code",
      targetKey: "code",
      as: "residence_status",
    });
  };

  (DownPaymentRule as any).modelName = "DownPaymentRule";

  return DownPaymentRule;
};
