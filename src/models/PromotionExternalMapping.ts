import { DataTypes, Sequelize } from "sequelize";

export type PromotionExternalMappingAttributes = {
    id: string;
    promotion_id: string;
    external_promotion_id: string;
    platform_id?: string | null;
    external_promotion_numeric_id?: number | null;
    created_at?: string | null;
    updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
    let PromotionExternalMapping = sequelize.define(
        "PromotionExternalMapping",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            promotion_id: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            external_promotion_id: {
                type: DataTypes.STRING,
                allowNull: false,
            },

            platform_id: {
                type: DataTypes.UUID,
                allowNull: true,
            },
            external_promotion_numeric_id: {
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
            modelName: "PromotionExternalMapping",
            tableName: "promotion_external_mappings",
            createdAt: "created_at",
            updatedAt: "updated_at",

        }
    );

    (PromotionExternalMapping as any).modelName = "PromotionExternalMapping";
    (PromotionExternalMapping as any).associate = (models: any) => {
        PromotionExternalMapping.belongsTo(models.Promotion, {
            foreignKey: "promotion_id",
            as: "promotion",
        });

        PromotionExternalMapping.belongsTo(models.Platform, {
            foreignKey: "platform_id",
            as: "platform",
        });

    };
    return PromotionExternalMapping;
};
