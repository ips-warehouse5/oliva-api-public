import { DataTypes, Sequelize } from "sequelize";

export type AreaAttributes = {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    latitude?: string | null;
    longitude?: string | null;
    avg_sell_price?: number | null;
    avg_sell_price_status?: string | null;
    avg_rent_price?: number | null;
    avg_rent_price_status?: string | null;
    avg_vacancy?: number | null;
    avg_vacancy_status?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    created_platform_id?: string | null;
    updated_platform_id?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let Area = sequelize.define(
        "Area",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            code: {
                type: DataTypes.STRING,
                allowNull: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            description: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            latitude: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            longitude: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            avg_sell_price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            avg_sell_price_status: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            avg_rent_price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            avg_rent_price_status: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            avg_vacancy: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            avg_vacancy_status: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            created_platform_id: {
                type: DataTypes.UUID,
                allowNull: true,
            },
            updated_platform_id: {
                type: DataTypes.UUID,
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
            modelName: "Area",
            tableName: "areas",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true, // enables soft deletes using deleted_at
        }
    );

    (Area as any).modelName = "Area";
    (Area as any).associate = (models: any) => {
        Area.hasMany(models.AreaMetric, { foreignKey: 'area_id', as: "metrics" });
        Area.hasMany(models.AreaFacility, { foreignKey: 'area_id', as: "facilities" });
        Area.hasMany(models.Promotion, { foreignKey: 'area_id', as: "promotions" });
    };
    return Area;
};
