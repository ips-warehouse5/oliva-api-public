import { DataTypes, Sequelize } from "sequelize";

export type DocumentTypeTranslationsAttributes = {
  id: string;
  document_type_id: string;
  lang_id: string;
  name: string;
  description?: string | null;
  help_text?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let DocumentTypeTranslations = sequelize.define(
    "DocumentTypeTranslations",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      document_type_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'document_types',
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
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      help_text: {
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
      modelName: "DocumentTypeTranslations",
      tableName: "document_type_translations",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ['document_type_id', 'lang_id']
        },
        {
          fields: ['lang_id']
        }
      ]
    }
  );

  (DocumentTypeTranslations as any).modelName = "DocumentTypeTranslations";

  (DocumentTypeTranslations as any).associate = (models: any) => {
    DocumentTypeTranslations.belongsTo(models.DocumentTypes, {
      foreignKey: 'document_type_id',
      as: 'documentType'
    });

    DocumentTypeTranslations.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return DocumentTypeTranslations;
};
