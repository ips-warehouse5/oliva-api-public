import { DataTypes, Sequelize } from "sequelize";

export type AreaFacilityAttributes = {
    id: string;
    area_id: string;
    category: string;
    name: string;
    description?: string | null;
    photo_url_id?: string | null;
    distance_km?: number | null;
    created_at?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let AreaFacility = sequelize.define(
        "AreaFacility",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            area_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: { model: 'areas', key: 'id' },
                onDelete: 'CASCADE'
            },
            category: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            description: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            photo_url_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: "files",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL",
            },
            distance_km: {
                type: DataTypes.DECIMAL(10, 2),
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
            modelName: "AreaFacility",
            tableName: "area_facilities",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true, // enables soft deletes using deleted_at
        }
    );

    (AreaFacility as any).modelName = "AreaFacility";
    (AreaFacility as any).associate = (models: any) => {
        AreaFacility.belongsTo(models.Area, {
            foreignKey: "area_id",
            as: "area",
        });
        AreaFacility.belongsTo(models.Files, {
            foreignKey: "photo_url_id",
            as: "photoUrl",
        });
    };
    return AreaFacility;
};
