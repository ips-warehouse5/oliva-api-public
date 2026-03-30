import { DataTypes, Sequelize } from "sequelize";

export type ExternalSourceAttributes = {
    id: string;
    source_name: string;
    base_url: string;
    is_active: boolean;
    created_at?: string | null;
    updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let ExternalSource = sequelize.define(
        "ExternalSource",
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
            base_url: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            is_active: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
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
            modelName: "ExternalSource",
            tableName: "external_sources",
            createdAt: "created_at",
            updatedAt: "updated_at",
        }
    );

    (ExternalSource as any).modelName = "ExternalSource";
    return ExternalSource;
};
