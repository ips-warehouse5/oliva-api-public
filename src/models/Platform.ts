import { DataTypes, Sequelize } from "sequelize";

export type PlatformAttributes = {
    id: string;
    name: string;
    short_name: string;
    description: string;
    type: string;
    is_active: boolean;
    created_at?: string | null;
    updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let Platform = sequelize.define(
        "Platform",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            short_name: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            type: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            is_active: {
                type: DataTypes.BOOLEAN,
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
            modelName: "Platform",
            tableName: "platforms",
            createdAt: "created_at",
            updatedAt: "updated_at",
        }
    );

    (Platform as any).modelName = "Platform";

    return Platform;
};
