import { DataTypes, Sequelize } from "sequelize";

export type RequirementTranslationsAttributes = {
  id: string;
  requirement_id: string;
  lang_id: string;
  help_text?: string | null;
  validation_message?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let RequirementTranslations = sequelize.define(
    "RequirementTranslations",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      requirement_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'financing_document_requirements',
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
      help_text: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      validation_message: {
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
    },
    {
      modelName: "RequirementTranslations",
      tableName: "requirement_translations",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ['requirement_id', 'lang_id']
        }
      ]
    }
  );

  (RequirementTranslations as any).modelName = "RequirementTranslations";

  (RequirementTranslations as any).associate = (models: any) => {
    RequirementTranslations.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return RequirementTranslations;
};
