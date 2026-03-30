import { DataTypes, Sequelize } from "sequelize";

export type UserNotificationPreferencesAttributes = {
  id: string;
  user_id: string;
  email_notifications?: boolean;
  marketing_campaigns?: boolean;
  newsletter?: boolean;
  sms_notifications?: boolean;
  created_at?: Date | null;
  updated_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  let UserNotificationPreferences = sequelize.define(
    "UserNotificationPreferences",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      email_notifications: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: "Enable/disable email notifications",
      },
      marketing_campaigns: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: "Enable/disable marketing campaign emails",
      },
      newsletter: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: "Enable/disable newsletter subscription",
      },
      sms_notifications: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "Enable/disable SMS notifications",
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
      modelName: "UserNotificationPreferences",
      tableName: "user_notification_preferences",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ["user_id"],
          name: "idx_user_notification_preferences_user_id",
        },
      ],
    }
  );

  (UserNotificationPreferences as any).modelName = "UserNotificationPreferences";

  (UserNotificationPreferences as any).associate = (models: any) => {
    UserNotificationPreferences.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return UserNotificationPreferences;
};
