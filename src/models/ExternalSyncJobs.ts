import { DataTypes, Sequelize } from "sequelize";

export type ExternalSyncJobsAttributes = {
    id: string;
    source_name: string;
    sync_type: string;
    status: string;
    error: string;
    started_at: string;
    finished_at: string;
    created_at?: string | null;
    updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let ExternalSyncJobs = sequelize.define(
        "ExternalSyncJobs",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            source_name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            sync_type: {
                type: DataTypes.STRING,
                allowNull: false,
            },

            status: {
                type: DataTypes.STRING,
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
            modelName: "ExternalSyncJobs",
            tableName: "external_sync_jobs",
            createdAt: "created_at",
            updatedAt: "updated_at",
        }
    );

    (ExternalSyncJobs as any).modelName = "ExternalSyncJobs";
    return ExternalSyncJobs;
};
