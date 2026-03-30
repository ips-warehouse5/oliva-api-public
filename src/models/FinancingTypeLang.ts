import { DataTypes, Sequelize } from "sequelize";

export type FinancingTypeLangAttributes = {
  id: string;
  financing_type_id: string;
  lang_id: string;
  title: string;
  description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingTypeLang = sequelize.define(
    "FinancingTypeLang",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      financing_type_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'financing_types',
          key: 'id'
        }
      },
      lang_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'languages',
          key: 'id'
        }
      },
      title: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      created_at: {
        allowNull: true,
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
      modelName: "FinancingTypeLang",
      tableName: "financing_type_lang",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      indexes: [
        {
          unique: true,
          fields: ['financing_type_id', 'lang_id']
        }
      ]
    }
  );

  (FinancingTypeLang as any).modelName = "FinancingTypeLang";

  (FinancingTypeLang as any).associate = (models: any) => {
    FinancingTypeLang.belongsTo(models.FinancingTypes, {
      foreignKey: 'financing_type_id',
      as: 'financingType'
    });

    FinancingTypeLang.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return FinancingTypeLang;
};