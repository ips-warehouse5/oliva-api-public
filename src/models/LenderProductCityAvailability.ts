import { DataTypes, Sequelize } from "sequelize";

export type LenderProductCityAvailabilityAttributes = {
  id: string;
  lender_product_id: string;
  city_id: string;
  country_id: string; // NEW FIELD
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let LenderProductCityAvailability = sequelize.define(
    "LenderProductCityAvailability",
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
      city_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "cities",
          key: "id",
        },
      },
      country_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "countries",
          key: "id",
        },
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
    },
    {
      modelName: "LenderProductCityAvailability",
      tableName: "lender_product_city_availability",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          unique: true,
          fields: ["lender_product_id", "city_id", "country_id"], // updated unique constraint
        },
        { fields: ["lender_product_id"] },
        { fields: ["city_id"] },
        { fields: ["country_id"] },
        { fields: ["is_active"] },
      ],
    }
  );

  (LenderProductCityAvailability as any).modelName = "LenderProductCityAvailability";

  (LenderProductCityAvailability as any).associate = (models: any) => {
    LenderProductCityAvailability.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lenderProduct",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    LenderProductCityAvailability.belongsTo(models.City, {
      foreignKey: "city_id",
      as: "city",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    LenderProductCityAvailability.belongsTo(models.Country, {
      foreignKey: "country_id",
      as: "country",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  };

  return LenderProductCityAvailability;
};
