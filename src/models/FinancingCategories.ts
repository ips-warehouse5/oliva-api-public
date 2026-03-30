import { DataTypes, Sequelize } from "sequelize";

export type FinancingCategoriesAttributes = {
  id: string;
  slug?: string;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingCategories = sequelize.define(
    "FinancingCategories",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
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
      modelName: "FinancingCategories",
      tableName: "financing_categories",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  (FinancingCategories as any).modelName = "FinancingCategories";

  (FinancingCategories as any).associate = (models: any) => {
    FinancingCategories.hasMany(models.FinancingCategoryLang, {
      foreignKey: 'financing_category_id',
      as: 'translations'
    });

    FinancingCategories.hasMany(models.FinancingTypes, {
      foreignKey: 'financing_category_id',
      as: 'financingTypes'
    });
  };

  return FinancingCategories;
};