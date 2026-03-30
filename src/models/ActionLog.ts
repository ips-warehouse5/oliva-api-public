import { DataTypes, Sequelize } from "sequelize";

export type ActionLogAttributes = {
  id: string;
  closing_process_id?: string | null;
  actor_id?: string | null;
  actor_role?: string | null;
  action_type: string;
  payload?: object | null;
  idempotency_key?: string | null;
  created_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const ActionLog = sequelize.define(
    "ActionLog",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      closing_process_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      actor_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      actor_role: {
        type: DataTypes.STRING(32),
        allowNull: true,
      },
      action_type: {
        type: DataTypes.STRING(128),
        allowNull: false,
      },
      payload: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      idempotency_key: {
        type: DataTypes.STRING(128),
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      modelName: "ActionLog",
      tableName: "action_logs",
      createdAt: "created_at",
      updatedAt: false,
      paranoid: false,
      indexes: [
        { fields: ["closing_process_id"] },
        { fields: ["actor_id"] },
        { fields: ["action_type"] },
      ],
    }
  );

  (ActionLog as any).modelName = "ActionLog";

  (ActionLog as any).associate = (models: any) => {
    ActionLog.belongsTo(models.ClosingProcess, {
      foreignKey: "closing_process_id",
      as: "closingProcess",
    });
    ActionLog.belongsTo(models.User, { foreignKey: "actor_id", as: "actor" });
  };

  return ActionLog;
};
