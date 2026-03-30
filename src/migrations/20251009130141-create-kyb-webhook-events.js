"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("kyb_webhook_events", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      kyb_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "kyb_verifications",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      provider: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      event_type: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      payload_json: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
      received_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      processed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Indexes
    await queryInterface.addIndex("kyb_webhook_events", ["kyb_id"], {
      name: "idx_kyb_webhook_events_kyb_id",
    });

    await queryInterface.addIndex("kyb_webhook_events", ["provider"], {
      name: "idx_kyb_webhook_events_provider",
    });

    await queryInterface.addIndex("kyb_webhook_events", ["event_type"], {
      name: "idx_kyb_webhook_events_event_type",
    });

    await queryInterface.addIndex("kyb_webhook_events", ["received_at"], {
      name: "idx_kyb_webhook_events_received_at",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("kyb_webhook_events");
  },
};
