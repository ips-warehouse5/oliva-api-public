import { DataTypes, Sequelize } from "sequelize";

export type FinancingCategoryLangAttributes = {
  id: string;
  financing_category_id: string;
  lang_id: string;
  title: string;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingCategoryLang = sequelize.define(
    "FinancingCategoryLang",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      financing_category_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'financing_categories',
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
      modelName: "FinancingCategoryLang",
      tableName: "financing_category_lang",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      indexes: [
        {
          unique: true,
          fields: ['financing_category_id', 'lang_id']
        }
      ]
    }
  );

  (FinancingCategoryLang as any).modelName = "FinancingCategoryLang";

  (FinancingCategoryLang as any).associate = (models: any) => {
    FinancingCategoryLang.belongsTo(models.FinancingCategories, {
      foreignKey: 'financing_category_id',
      as: 'category'
    });

    FinancingCategoryLang.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return FinancingCategoryLang;
};