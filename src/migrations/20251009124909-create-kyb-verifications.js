"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("kyb_verifications", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      company_name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      registration_number: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      registration_country: {
        type: Sequelize.STRING(3),
        allowNull: false,
      },
      provider: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: "comply_advantage",
      },
      provider_ref: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM(
          "in_progress",
          "passed",
          "failed",
          "expired",
          "canceled"
        ),
        allowNull: false,
        defaultValue: "in_progress",
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      attempt_year: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      attempt_seq: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      failure_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      raw_result_json: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      user_agent: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      ip_address: {
        type: Sequelize.INET,
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    // Indexes
    await queryInterface.addIndex("kyb_verifications", ["user_id"], {
      name: "idx_kyb_verifications_user_id",
    });

    await queryInterface.addIndex(
      "kyb_verifications",
      ["registration_number"],
      {
        name: "idx_kyb_verifications_reg_number",
      }
    );

    await queryInterface.addIndex("kyb_verifications", ["status"], {
      name: "idx_kyb_verifications_status",
    });

    await queryInterface.addIndex(
      "kyb_verifications",
      ["user_id", "attempt_year", "attempt_seq"],
      {
        unique: true,
        name: "uniq_kyb_user_year_seq",
        where: {
          deleted_at: null,
        },
      }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("kyb_verifications");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_kyb_verifications_status";'
    );
  },
};
