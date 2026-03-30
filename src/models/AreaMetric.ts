import { DataTypes, Sequelize } from "sequelize";

export type AreaMetricAttributes = {
    id: string;
    area_id: string;
    unit_type: string;
    avg_sell_price?: number | null;
    avg_rent_price?: number | null;
    avg_occupancy?: number | null;
    created_at?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let AreaMetric = sequelize.define(
        "AreaMetric",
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
            unit_type: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            avg_sell_price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            avg_rent_price: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            avg_occupancy: {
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
            modelName: "AreaMetric",
            tableName: "area_metrics",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true, // enables soft deletes using deleted_at
        }
    );

    (AreaMetric as any).modelName = "AreaMetric";
    (AreaMetric as any).associate = (models: any) => {
        AreaMetric.belongsTo(models.Area, {
            foreignKey: "area_id",
            as: "area",
        });
    };
    return AreaMetric;
};
