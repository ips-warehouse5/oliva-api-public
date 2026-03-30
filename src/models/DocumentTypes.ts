import { DataTypes, Sequelize } from "sequelize";

export type DocumentTypesAttributes = {
  id: string;
  code: string;
  category: string;
  icon?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let DocumentTypes = sequelize.define(
    "DocumentTypes",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      code: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true,
      },
      category: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      icon: {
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
      modelName: "DocumentTypes",
      tableName: "document_types",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
    }
  );

  (DocumentTypes as any).modelName = "DocumentTypes";

  (DocumentTypes as any).associate = (models: any) => {
    DocumentTypes.hasMany(models.DocumentTypeTranslations, {
      foreignKey: "document_type_id",
      as: "translations",
    });

    DocumentTypes.hasMany(models.FinancingDocumentRequirements, {
      foreignKey: "document_type_id",
      as: "requirements",
    });
  };

  return DocumentTypes;
};
