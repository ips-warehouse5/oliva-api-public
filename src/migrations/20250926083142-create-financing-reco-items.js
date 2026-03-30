"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("financing_reco_items", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      reco_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "financing_recommendations",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      lender_product_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "lender_products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      required_cash_day_one: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
        comment: "Down payment + all fees",
      },
      est_monthly_payment: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
      },
      initial_rate_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: false,
      },
      payload_json: {
        type: Sequelize.JSONB,
        allowNull: true,
        comment: "Detailed breakdown: fees, calculations, etc.",
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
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

    // Add indexes
    await queryInterface.addIndex("financing_reco_items", ["reco_id"]);
    await queryInterface.addIndex("financing_reco_items", [
      "lender_product_id",
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("financing_reco_items");
  },
};
