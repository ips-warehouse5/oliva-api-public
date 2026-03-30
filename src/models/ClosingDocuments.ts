import { DataTypes, Sequelize } from "sequelize";

export type ClosingDocumentAttributes = {
  id: string;
  closing_process_id?: string | null;
  type: string;
  uploaded_by: string;
  url: string;
  name?: string | null;
  status?: string;
  provider_meta?: object | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const ClosingDocument = sequelize.define(
    "ClosingDocument",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      closing_process_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      type: {
        type: DataTypes.STRING(32),
        allowNull: false,
      },
      uploaded_by: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("UPLOADED", "VERIFIED", "REJECTED", "SIGNED"),
        allowNull: false,
        defaultValue: "UPLOADED",
      },
      provider_meta: {
        type: DataTypes.JSONB,
        allowNull: true,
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
    },
    {
      modelName: "ClosingDocument",
      tableName: "closing_document",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      indexes: [
        { fields: ["closing_process_id"] },
        { fields: ["uploaded_by"] },
        { fields: ["type", "status"] },
      ],
    }
  );

  (ClosingDocument as any).modelName = "ClosingDocument";

  (ClosingDocument as any).associate = (models: any) => {
    ClosingDocument.belongsTo(models.ClosingProcess, {
      foreignKey: "closing_process_id",
      as: "closingProcess",
    });
    ClosingDocument.belongsTo(models.User, {
      foreignKey: "uploaded_by",
      as: "uploader",
    });
  };

  return ClosingDocument;
};
