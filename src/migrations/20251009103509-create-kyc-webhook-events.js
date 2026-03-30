"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("kyc_webhook_events", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      kyc_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "kyc_verifications",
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
    await queryInterface.addIndex("kyc_webhook_events", ["kyc_id"], {
      name: "idx_kyc_webhook_events_kyc_id",
    });

    await queryInterface.addIndex("kyc_webhook_events", ["provider"], {
      name: "idx_kyc_webhook_events_provider",
    });

    await queryInterface.addIndex("kyc_webhook_events", ["event_type"], {
      name: "idx_kyc_webhook_events_event_type",
    });

    await queryInterface.addIndex("kyc_webhook_events", ["received_at"], {
      name: "idx_kyc_webhook_events_received_at",
    });

    await queryInterface.addIndex("kyc_webhook_events", ["processed_at"], {
      name: "idx_kyc_webhook_events_processed_at",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("kyc_webhook_events");
  },
};
