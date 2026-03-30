"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("user_kyb_status", {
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
      last_kyb_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "kyb_verifications",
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
      company_name: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      registration_number: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Indexes
    await queryInterface.addIndex("user_kyb_status", ["status"], {
      name: "idx_user_kyb_status_status",
    });

    await queryInterface.addIndex("user_kyb_status", ["expires_at"], {
      name: "idx_user_kyb_status_expires_at",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("user_kyb_status");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_user_kyb_status_status";'
    );
  },
};
