"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("user_kyc_status", {
      user_id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      status: {
        type: Sequelize.ENUM(
          "never",
          "in_progress",
          "passed",
          "failed",
          "expired"
        ),
        allowNull: false,
        defaultValue: "never",
      },
      last_kyc_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      passed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      renewals_this_year: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      last_check_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Indexes
    await queryInterface.addIndex("user_kyc_status", ["status"], {
      name: "idx_user_kyc_status_status",
    });

    await queryInterface.addIndex("user_kyc_status", ["expires_at"], {
      name: "idx_user_kyc_status_expires_at",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("user_kyc_status");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_user_kyc_status_status";'
    );
  },
};
