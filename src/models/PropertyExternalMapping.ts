import { DataTypes, Sequelize } from "sequelize";

export type PropertyExternalMappingAttributes = {
    id: string;
    property_id: string;
    external_property_id: string;
    external_payload?: string | null;
    platform_id?: string | null;
    external_property_numeric_id?: number | null;
    created_at?: string | null;
    updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let PropertyExternalMapping = sequelize.define(
        "PropertyExternalMapping",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            property_id: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            external_property_id: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            external_payload: {
                type: DataTypes.JSONB,
                allowNull: true,
            },
            platform_id: {
                type: DataTypes.UUID,
                allowNull: true,
            },
            external_property_numeric_id: {
                type: DataTypes.INTEGER,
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
            modelName: "PropertyExternalMapping",
            tableName: "property_external_mappings",
            createdAt: "created_at",
            updatedAt: "updated_at",

        }
    );

    (PropertyExternalMapping as any).modelName = "PropertyExternalMapping";
    (PropertyExternalMapping as any).associate = (models: any) => {
        PropertyExternalMapping.belongsTo(models.Listing, {
            foreignKey: "property_id",
            as: "listing",
        });

        PropertyExternalMapping.belongsTo(models.Platform, {
            foreignKey: "platform_id",
            as: "platform",
        });

    };
    return PropertyExternalMapping;
};
