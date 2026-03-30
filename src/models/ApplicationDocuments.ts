import { DataTypes, Sequelize } from "sequelize";

export type DocumentStatus = 'uploaded' | 'verified' | 'rejected';

export type ApplicationDocumentsAttributes = {
  id: string;
  application_id: string;
  document_requirement_id?: string | null;
  file_id: string;
  document_type_id: string;
  status?: DocumentStatus;
  rejection_reason?: string | null;
  uploaded_at?: string | null;
  verified_at?: string | null;
  verified_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ApplicationDocuments = sequelize.define(
    "ApplicationDocuments",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      application_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "financing_applications",
          key: "id",
        },
      },
      document_requirement_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "financing_document_requirements",
          key: "id",
        },
      },
      file_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "files",
          key: "id",
        },
      },
      document_type_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "document_types",
          key: "id",
        },
      },
      status: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: 'uploaded',
      },
      rejection_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      uploaded_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      verified_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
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
      modelName: "ApplicationDocuments",
      tableName: "application_documents",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["application_id"],
        },
        {
          fields: ["document_type_id"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["deleted_at"],
        },
      ],
    }
  );

  (ApplicationDocuments as any).modelName = "ApplicationDocuments";

  (ApplicationDocuments as any).associate = (models: any) => {
    ApplicationDocuments.belongsTo(models.FinancingApplications, {
      foreignKey: "application_id",
      as: "application",
    });

    ApplicationDocuments.belongsTo(models.Files, {
      foreignKey: "file_id",
      as: "file",
    });

    ApplicationDocuments.belongsTo(models.DocumentTypes, {
      foreignKey: "document_type_id",
      as: "documentType",
    });

    ApplicationDocuments.belongsTo(models.User, {
      foreignKey: "verified_by",
      as: "verifier",
    });
  };

  return ApplicationDocuments;
};