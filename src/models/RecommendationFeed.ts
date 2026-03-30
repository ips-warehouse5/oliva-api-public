import { DataTypes, Sequelize } from "sequelize";

module.exports = (sequelize: Sequelize) => {
  const RecommendationFeed = sequelize.define(
    "RecommendationFeed",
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
      payload_hash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      result: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      ttl: {
        type: DataTypes.INTEGER,
        defaultValue: 60, // seconds
      },
    },
    {
      tableName: "recommendation_feed",
      modelName: "RecommendationFeed",
      timestamps: false,
    }
  );

  (RecommendationFeed as any).modelName = "RecommendationFeed";

  (RecommendationFeed as any).associate = (models: any) => {
    RecommendationFeed.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return RecommendationFeed;
};
