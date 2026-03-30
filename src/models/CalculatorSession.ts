import { DataTypes, Sequelize } from "sequelize";

export type CalculatorSessionAttributes = {
  id: string;
  listing_id?: string | null;
  user_id?: string | null;
  input_json?: any | null;
  output_json?: any | null;
  saved_at?: Date | null;
  committed_by?: string | null;
  committed_at?: Date | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const CalculatorSession = sequelize.define(
    "CalculatorSession",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      listing_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "listings", key: "id" },
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "users", key: "id" },
      },
      input_json: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      output_json: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      saved_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      committed_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "users", key: "id" },
      },
      committed_at: {
        type: DataTypes.DATE,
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
      modelName: "CalculatorSession",
      tableName: "calculator_sessions",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (CalculatorSession as any).modelName = "CalculatorSession";

  (CalculatorSession as any).associate = (models: any) => {
    CalculatorSession.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
    CalculatorSession.belongsTo(models.User, {
      foreignKey: "committed_by",
      as: "committedBy",
    });
    CalculatorSession.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
    CalculatorSession.hasMany(models.FinancingRecommendation, {
      foreignKey: "session_id",
      as: "recommendations",
    });
  };

  return CalculatorSession;
};
