import { DataTypes, Sequelize } from "sequelize";

export type FinancingFeaturesAttributes = {
  id: string;
  financing_type_id: string;
  sort_order?: number;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingFeatures = sequelize.define(
    "FinancingFeatures",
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
      sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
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
      modelName: "FinancingFeatures",
      tableName: "financing_features",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  (FinancingFeatures as any).modelName = "FinancingFeatures";

  (FinancingFeatures as any).associate = (models: any) => {
    FinancingFeatures.belongsTo(models.FinancingTypes, {
      foreignKey: 'financing_type_id',
      as: 'financingType'
    });

    FinancingFeatures.hasMany(models.FinancingFeatureLang, {
      foreignKey: 'financing_feature_id',
      as: 'translations'
    });
  };

  return FinancingFeatures;
};