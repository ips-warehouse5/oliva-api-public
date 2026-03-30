"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("kyc_components", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      kyc_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      kind: {
        type: Sequelize.ENUM(
          "document_auth",
          "face_match",
          "liveness",
          "sanctions",
          "proof_of_address",
          "aml_check"
        ),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM("passed", "failed", "inconclusive"),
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
    await queryInterface.addIndex("kyc_components", ["kyc_id"], {
      name: "idx_kyc_components_kyc_id",
    });

    await queryInterface.addIndex("kyc_components", ["kind"], {
      name: "idx_kyc_components_kind",
    });

    await queryInterface.addIndex("kyc_components", ["status"], {
      name: "idx_kyc_components_status",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("kyc_components");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_kyc_components_kind";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_kyc_components_status";'
    );
  },
};
