"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("kyb_components", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      kyb_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "kyb_verifications",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      kind: {
        type: Sequelize.ENUM(
          "company_registry",
          "ubo_verification",
          "sanctions_screening",
          "pep_check",
          "adverse_media",
          "financial_health",
          "tax_compliance"
        ),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          "passed",
          "failed",
          "inconclusive",
          "requires_review"
        ),
        allowNull: false,
      },
      score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      details_json: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      component_order: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      failed_reason_code: {
        type: Sequelize.TEXT,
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
    await queryInterface.addIndex("kyb_components", ["kyb_id"], {
      name: "idx_kyb_components_kyb_id",
    });

    await queryInterface.addIndex("kyb_components", ["kind"], {
      name: "idx_kyb_components_kind",
    });

    await queryInterface.addIndex("kyb_components", ["status"], {
      name: "idx_kyb_components_status",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("kyb_components");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_kyb_components_kind";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_kyb_components_status";'
    );
  },
};
