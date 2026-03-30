import { QueryInterface, DataTypes } from "sequelize";

const migration = {
  async up(queryInterface: QueryInterface) {
    await queryInterface.createTable("user_registration_emails", {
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
    });

    // Add indexes
    await queryInterface.addIndex("user_registration_emails", ["user_id"], {
      name: "idx_user_id",
    });

    await queryInterface.addIndex(
      "user_registration_emails",
      ["user_id", "email_type"],
      {
        name: "idx_user_email_type",
      }
    );

    await queryInterface.addIndex("user_registration_emails", ["sent_at"], {
      name: "idx_sent_at",
    });

    // Add unique constraint
    await queryInterface.addConstraint("user_registration_emails", {
      fields: ["user_id", "email_type"],
      type: "unique",
      name: "unique_user_email_type",
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.dropTable("user_registration_emails");
  },
};

export default migration;
