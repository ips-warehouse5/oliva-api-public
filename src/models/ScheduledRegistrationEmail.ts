import { DataTypes, Model, Sequelize } from "sequelize";

interface ScheduledRegistrationEmailAttributes {
  id: string;
  user_id: string;
  email_type: "15min" | "1day" | "3day" | "7day";
  scheduled_at: Date;
  status: "pending" | "queued" | "sent" | "failed" | "cancelled";
  attempts: number;
  sent_at?: Date;
  error_message?: string;
  created_at?: Date;
  updated_at?: Date;
}

module.exports = (sequelize: Sequelize) => {
  class ScheduledRegistrationEmail
    extends Model<ScheduledRegistrationEmailAttributes>
    implements ScheduledRegistrationEmailAttributes
  {
    declare id: string;
    declare user_id: string;
    declare email_type: "15min" | "1day" | "3day" | "7day";
    declare scheduled_at: Date;
    declare status: "pending" | "queued" | "sent" | "failed" | "cancelled";
    declare attempts: number;
    declare sent_at?: Date;
    declare error_message?: string;
    declare created_at: Date;
    declare updated_at: Date;

    // Associations
    declare readonly user?: any;
  }

  ScheduledRegistrationEmail.init(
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
      },
      email_type: {
        type: DataTypes.ENUM("15min", "1day", "3day", "7day"),
        allowNull: false,
      },
      scheduled_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("pending", "queued", "sent", "failed", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },
      attempts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      sent_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      error_message: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      tableName: "scheduled_registration_emails",
      timestamps: true,
      underscored: true,
    }
  );

  (ScheduledRegistrationEmail as any).modelName = "ScheduledRegistrationEmail";

  (ScheduledRegistrationEmail as any).associate = (models: any) => {
    ScheduledRegistrationEmail.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return ScheduledRegistrationEmail;
};
