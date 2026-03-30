import { DataTypes, Sequelize } from "sequelize";

export type CityAttributes = {
  id: string;
  country_id: string;
  name: string;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let City = sequelize.define(
    "City",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      country_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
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
      modelName: "City",
      tableName: "cities",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (City as any).modelName = "City";

  (City as any).associate = (models: any) => {
    City.belongsTo(models.Country, {
      foreignKey: "country_id",
      as: "country",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    City.hasMany(models.LenderCityAvailability, {
      foreignKey: "city_id",
      as: "lenderAvailability",
    });

    City.hasMany(models.LenderProductCityAvailability, {
      foreignKey: "city_id",
      as: "lenderProductAvailability",
    });
  };

  return City;
};
