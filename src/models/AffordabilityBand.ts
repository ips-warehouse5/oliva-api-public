import { DataTypes, Sequelize } from "sequelize";

module.exports = (sequelize: Sequelize) => {
  const AffordabilityBand = sequelize.define(
    "AffordabilityBand",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      min_price: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      max_price: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      computed_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "affordability_bands",
      modelName: "AffordabilityBands",
      timestamps: false,
    }
  );

  (AffordabilityBand as any).modelName = "AffordabilityBand";

  (AffordabilityBand as any).associate = (models: any) => {
    // e.g. RecommendationFeed.belongsTo(models.User, { foreignKey: "user_id" });
  };

  return AffordabilityBand;
};
