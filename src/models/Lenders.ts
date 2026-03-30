import { DataTypes, Sequelize } from "sequelize";

export type LendersAttributes = {
  id: string;
  name: string;
  logo_asset_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Lenders = sequelize.define(
    "Lenders",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true,
      },
      logo_asset_url: {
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
      modelName: "Lenders",
      tableName: "lenders",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  (Lenders as any).modelName = "Lenders";

  (Lenders as any).associate = (models: any) => {
    Lenders.hasMany(models.LendersLang, {
      foreignKey: 'lender_id',
      as: 'translations'
    });

    Lenders.hasMany(models.LenderCityAvailability, {
      foreignKey: 'lender_id',
      as: 'cityAvailability'
    });

    Lenders.hasMany(models.LenderProducts, {
      foreignKey: 'lender_id',
      as: 'products'
    });
  };

  return Lenders;
};