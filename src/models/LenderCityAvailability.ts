import { DataTypes, Sequelize } from "sequelize";

export type LenderCityAvailabilityAttributes = {
  id: string;
  lender_id: string;
  city_id: string;
  country_id: string;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let LenderCityAvailability = sequelize.define(
    "LenderCityAvailability",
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
          model: "countries", // assumes you have a "countries" table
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
      modelName: "LenderCityAvailability",
      tableName: "lender_city_availability",
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          unique: true,
          fields: ["lender_id", "city_id", "country_id"], // updated unique index
        },
        {
          fields: ["lender_id"],
        },
        {
          fields: ["city_id"],
        },
        {
          fields: ["country_id"],
        },
        {
          fields: ["is_active"],
        },
      ],
    }
  );

  (LenderCityAvailability as any).modelName = "LenderCityAvailability";

  (LenderCityAvailability as any).associate = (models: any) => {
    LenderCityAvailability.belongsTo(models.Lenders, {
      foreignKey: "lender_id",
      as: "lender",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    LenderCityAvailability.belongsTo(models.City, {
      foreignKey: "city_id",
      as: "city",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    LenderCityAvailability.belongsTo(models.Country, {
      foreignKey: "country_id",
      as: "country",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  };

  return LenderCityAvailability;
};
