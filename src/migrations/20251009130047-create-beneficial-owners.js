"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("beneficial_owners", {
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
      full_name: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      ownership_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      nationality: {
        type: Sequelize.STRING(3),
        allowNull: true,
      },
      date_of_birth: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      is_pep: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      sanctions_hit: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      adverse_media_hit: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      kyc_verification_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      identification_document: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      verification_status: {
        type: Sequelize.ENUM("pending", "verified", "failed"),
        allowNull: false,
        defaultValue: "pending",
      },
      notes: {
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
    await queryInterface.addIndex("beneficial_owners", ["kyb_id"], {
      name: "idx_beneficial_owners_kyb_id",
    });

    await queryInterface.addIndex(
      "beneficial_owners",
      ["kyc_verification_id"],
      {
        name: "idx_beneficial_owners_kyc_id",
      }
    );

    await queryInterface.addIndex("beneficial_owners", ["is_pep"], {
      name: "idx_beneficial_owners_is_pep",
    });

    await queryInterface.addIndex("beneficial_owners", ["sanctions_hit"], {
      name: "idx_beneficial_owners_sanctions",
    });

    await queryInterface.addIndex(
      "beneficial_owners",
      ["verification_status"],
      {
        name: "idx_beneficial_owners_status",
      }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("beneficial_owners");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_beneficial_owners_verification_status";'
    );
  },
};
