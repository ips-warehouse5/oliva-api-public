import { DataTypes, Sequelize } from "sequelize";

export type FinancingFeatureLangAttributes = {
  id: string;
  financing_feature_id: string;
  lang_id: string;
  feature_text: string;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingFeatureLang = sequelize.define(
    "FinancingFeatureLang",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      financing_feature_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'financing_features',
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
      feature_text: {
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
      modelName: "FinancingFeatureLang",
      tableName: "financing_feature_lang",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      indexes: [
        {
          unique: true,
          fields: ['financing_feature_id', 'lang_id']
        }
      ]
    }
  );

  (FinancingFeatureLang as any).modelName = "FinancingFeatureLang";

  (FinancingFeatureLang as any).associate = (models: any) => {
    FinancingFeatureLang.belongsTo(models.FinancingFeatures, {
      foreignKey: 'financing_feature_id',
      as: 'financingFeature'
    });

    FinancingFeatureLang.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return FinancingFeatureLang;
};