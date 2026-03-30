import { DataTypes, Sequelize } from "sequelize";

export type FinancingRecommendationAttributes = {
  id: string;
  user_id: string;
  session_id: string;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const FinancingRecommendation = sequelize.define(
    "FinancingRecommendation",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      session_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "calculator_sessions",
          key: "id",
        },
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
      modelName: "FinancingRecommendation",
      tableName: "financing_recommendations",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (FinancingRecommendation as any).modelName = "FinancingRecommendation";
  (FinancingRecommendation as any).associate = (models: any) => {
    FinancingRecommendation.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
    FinancingRecommendation.belongsTo(models.CalculatorSession, {
      foreignKey: "session_id",
      as: "session",
    });
    FinancingRecommendation.hasMany(models.FinancingRecoItem, {
      foreignKey: "reco_id",
      as: "items",
    });
  };

  return FinancingRecommendation;
};
