"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1) Table
    await queryInterface.createTable("financing_document_requirements", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      financing_type: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "financing_types",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      buyer_type: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "employment_statuses",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      document_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "document_types",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      is_required: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      display_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      help_text: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // 2) Indexes
    await queryInterface.addIndex("financing_document_requirements", {
      fields: ["financing_type", "buyer_type"],
      name: "idx_fdr_financing_type_buyer_type",
    });

    await queryInterface.addIndex("financing_document_requirements", {
      fields: ["document_type_id"],
      name: "idx_fdr_document_type_id",
    });

    await queryInterface.addIndex("financing_document_requirements", {
      fields: ["is_required"],
      name: "idx_fdr_is_required",
    });

    await queryInterface.addIndex("financing_document_requirements", {
      fields: ["display_order"],
      name: "idx_fdr_display_order",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex(
      "financing_document_requirements",
      "idx_fdr_financing_type_buyer_type"
    );
    await queryInterface.removeIndex(
      "financing_document_requirements",
      "idx_fdr_document_type_id"
    );
    await queryInterface.removeIndex(
      "financing_document_requirements",
      "idx_fdr_is_required"
    );
    await queryInterface.removeIndex(
      "financing_document_requirements",
      "idx_fdr_display_order"
    );

    await queryInterface.dropTable("financing_document_requirements");
  },
};
