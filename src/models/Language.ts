import { DataTypes, Sequelize } from "sequelize";

export type LanguageAttributes = {
  id: string;
  code: string;
  name: string;
  native_name?: string | null;
  is_default?: boolean;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Language = sequelize.define(
    "Language",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      code: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      native_name: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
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
      modelName: "Language",
      tableName: "languages",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  (Language as any).modelName = "Language";

  (Language as any).associate = (models: any) => {

  };

  return Language;
};