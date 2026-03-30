import { DataTypes, Sequelize } from "sequelize";

export type ExternalSyncPageAttributes = {
  id: string;
  job_id: string;
  source_name: string;
  sync_type: string;
  page_number: number;
  status: string;
  records_count: number;
  error: string;
  started_at: string;
  finished_at: string;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ExternalSyncPage = sequelize.define(
    "ExternalSyncPage",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      job_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      source_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      sync_type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      page_number: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      records_count: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      error: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      started_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      finished_at: {
        type: DataTypes.DATE,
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
      modelName: "ExternalSyncPage",
      tableName: "external_sync_pages",
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  (ExternalSyncPage as any).modelName = "ExternalSyncPage";
  return ExternalSyncPage;
};
