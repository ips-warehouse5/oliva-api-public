import { DataTypes, Sequelize } from "sequelize";

export type FinancingTypesAttributes = {
  id: string;
  financing_category_id: string;
  slug?: string;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingTypes = sequelize.define(
    "FinancingTypes",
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
      modelName: "FinancingTypes",
      tableName: "financing_types",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  (FinancingTypes as any).modelName = "FinancingTypes";

  
  (FinancingTypes as any).associate = (models: any) => {
    FinancingTypes.belongsTo(models.FinancingCategories, {
      foreignKey: 'financing_category_id',
      as: 'category'
    });

    FinancingTypes.hasMany(models.FinancingTypeLang, {
      foreignKey: 'financing_type_id',
      as: 'translations'
    });

    FinancingTypes.hasMany(models.FinancingFeatures, {
      foreignKey: 'financing_type_id',
      as: 'features'
    });
  };

  return FinancingTypes;
};