import { DataTypes, Sequelize } from "sequelize";

export type NeighborhoodInsightsAttributes = {
  id?: string;
  neighborhood_id: string;
  avg_price_sqm?: number | null;
  avg_rent?: number | null;
  avg_vacancy_days?: number | null;
  comps_json?: object | null;
  deep_dive_json?: object | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let NeighborhoodInsights = sequelize.define(
    "NeighborhoodInsights",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      neighborhood_id: { type: DataTypes.UUID, allowNull: false },
      avg_price_sqm: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      avg_rent: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      avg_vacancy_days: { type: DataTypes.INTEGER, allowNull: true },
      comps_json: { type: DataTypes.JSONB, allowNull: true },
      deep_dive_json: { type: DataTypes.JSONB, allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "NeighborhoodInsights",
      tableName: "neighborhood_insights",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (NeighborhoodInsights as any).modelName = "NeighborhoodInsights";

  (NeighborhoodInsights as any).associate = (models: any) => {
    // optional association: NeighborhoodInsights.belongsTo(models.Neighborhood, { foreignKey: "neighborhood_id" });
  };

  return NeighborhoodInsights;
};
