import { DataTypes, Sequelize } from "sequelize";

export type AgentAttributes = {
    id: string;
    name: string;
    status: string;
    profile_url_id: string;
    country: string;
    languages: string[];
    area_ids: string[];
    developer_ids: string[];
    promotion_ids: string[];
    personal_email: string;
    personal_phone_number: string;
    properties_ids: string[];
    calendly_link: string;
    broker_card_number: string;
    broker_card_expiration_date: string;
    created_at?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let Agent = sequelize.define(
        "Agent",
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
            status: {
                type: DataTypes.ENUM('active', 'inactive'),
                allowNull: true,
            },
            profile_url_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: "files",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL",
            },
            country: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            languages: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            area_ids: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            developer_ids: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            promotion_ids: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: true,
                unique: true,
            },
            phone_number: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            personal_email: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            personal_phone_number: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            properties_ids: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            calendly_link: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            broker_card_number: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            broker_card_expiration_date: {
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
            deleted_at: {
                allowNull: true,
                type: DataTypes.DATE,
            },
        },
        {
            modelName: "Agent",
            tableName: "agents",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true, // enables soft deletes using deleted_at
        }
    );

    (Agent as any).modelName = "Agent";
    (Agent as any).associate = (models: any) => {
        Agent.belongsTo(models.Files, {
            foreignKey: "profile_url_id",
            as: "profileUrl",
        });
    };
    return Agent;
};
