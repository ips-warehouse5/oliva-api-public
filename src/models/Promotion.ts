import { DataTypes, Sequelize } from "sequelize";

export type PromotionAttributes = {
    id: string;
    name: string;
    code: string;
    developer_id: string;
    area_id: string;
    overview: string;
    value_propositions: string;
    payment_plans: string;
    total_units: string;
    sales_date: string;
    city: string;
    country: string;
    description?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    deleted_at?: string | null;
    created_platform_id?: string;
    updated_platform_id?: string;
};

module.exports = (sequelize: Sequelize) => {
    let Promotion = sequelize.define(
        "Promotion",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            code: {
                type: DataTypes.STRING,
                allowNull: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            developer_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'developers',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },

            area_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: 'areas',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            overview: DataTypes.TEXT,
            value_propositions: {
                type: DataTypes.JSONB,
                defaultValue: []
            },
            payment_plans: {
                type: DataTypes.JSONB,
                defaultValue: []
            },
            total_units: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            sales_date: {
                type: DataTypes.DATE,
                allowNull: true
            },
            city: {
                type: DataTypes.STRING,
                allowNull: true
            },
            country: {
                type: DataTypes.STRING,
                allowNull: true
            },
            created_platform_id: {
                type: DataTypes.STRING,
                allowNull: true
            },
            updated_platform_id: {
                type: DataTypes.STRING,
                allowNull: true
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
            modelName: "Promotion",
            tableName: "promotions",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true, // enables soft deletes using deleted_at
        }
    );

    (Promotion as any).modelName = "Promotion";

    (Promotion as any).associate = (models: any) => {
        Promotion.belongsTo(models.Developer, {
            foreignKey: "developer_id",
            as: "developer",
        });
        Promotion.belongsTo(models.Area, {
            foreignKey: "area_id",
            as: "area",
        });

    };

    return Promotion;
};
