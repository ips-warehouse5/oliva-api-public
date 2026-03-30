import { DataTypes, Sequelize, Model } from "sequelize";

export type UserRegistrationEmailAttributes = {
  id: string;
  user_id: string;
  email_type: "15min" | "1day" | "3day" | "7day";
  sent_at: Date;
  email_status: "sent" | "failed" | "bounced";
  postmark_message_id?: string | null;
  created_at?: Date;
  updated_at?: Date;
};

module.exports = (sequelize: Sequelize) => {
  class UserRegistrationEmail
    extends Model<UserRegistrationEmailAttributes>
    implements UserRegistrationEmailAttributes
  {
    declare id: string;
    declare user_id: string;
    declare email_type: "15min" | "1day" | "3day" | "7day";
    declare sent_at: Date;
    declare email_status: "sent" | "failed" | "bounced";
    declare postmark_message_id: string | null;
    declare created_at: Date;
    declare updated_at: Date;
  }

  UserRegistrationEmail.init(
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
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      email_type: {
        type: DataTypes.ENUM("15min", "1day", "3day", "7day"),
        allowNull: false,
      },
      sent_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      email_status: {
        type: DataTypes.ENUM("sent", "failed", "bounced"),
        allowNull: false,
        defaultValue: "sent",
      },
      postmark_message_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "UserRegistrationEmail",
      tableName: "user_registration_emails",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ["user_id"],
          name: "idx_user_id",
        },
        {
          fields: ["user_id", "email_type"],
          name: "idx_user_email_type",
        },
        {
          fields: ["sent_at"],
          name: "idx_sent_at",
        },
        {
          unique: true,
          fields: ["user_id", "email_type"],
          name: "unique_user_email_type",
        },
      ],
    }
  );

  (UserRegistrationEmail as any).modelName = "UserRegistrationEmail";

  (UserRegistrationEmail as any).associate = (models: any) => {
    UserRegistrationEmail.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return UserRegistrationEmail;
};
