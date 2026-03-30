import { QueryInterface, DataTypes } from "sequelize";

export default {
  up: async (queryInterface: QueryInterface): Promise<void> => {
    // Check if table already exists
    const tableExists = await queryInterface.showAllTables().then(tables => 
      tables.includes('scheduled_registration_emails')
    );

    if (tableExists) {
      console.log("Table 'scheduled_registration_emails' already exists, skipping creation...");
      return;
    }

    await queryInterface.createTable("scheduled_registration_emails", {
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
      scheduled_at: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: "Exact time when email should be sent",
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
        comment: "Number of send attempts",
      },
      sent_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "Actual time when email was sent",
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
    });

    // Index for efficient scheduler queries
    await queryInterface.addIndex("scheduled_registration_emails", {
      fields: ["status", "scheduled_at"],
      name: "idx_scheduled_emails_status_time",
    });

    // Index for user lookups
    await queryInterface.addIndex("scheduled_registration_emails", {
      fields: ["user_id"],
      name: "idx_scheduled_emails_user",
    });

    // Index for email type queries
    await queryInterface.addIndex("scheduled_registration_emails", {
      fields: ["email_type"],
      name: "idx_scheduled_emails_type",
    });

    // Unique constraint to prevent duplicate schedules
    // Check if constraint exists before creating
    try {
      await queryInterface.addConstraint("scheduled_registration_emails", {
        fields: ["user_id", "email_type"],
        type: "unique",
        name: "unique_user_email_type_scheduled",
      });
    } catch (error) {
      console.log("Constraint already exists, skipping...");
    }
  },

  down: async (queryInterface: QueryInterface): Promise<void> => {
    await queryInterface.dropTable("scheduled_registration_emails");
  },
};
