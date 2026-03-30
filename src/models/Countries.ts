import { DataTypes, Sequelize } from "sequelize";

export type CountryAttributes = {
  id: string;
  name: string;
  iso_code: string;
  flag_url?: string | null;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Country = sequelize.define(
    "Country",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      iso_code: {
        type: DataTypes.STRING(3),
        allowNull: false,
        unique: true,
      },
      flag_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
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
      modelName: "Country",
      tableName: "countries",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (Country as any).modelName = "Country";

  (Country as any).associate = (models: any) => {
    Country.hasMany(models.City, {
      foreignKey: "country_id",
      as: "cities",
    });
  };

  return Country;
};
