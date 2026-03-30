"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("product_comparison_items", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      comparison_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "product_comparisons",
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
      initial_rate_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: false,
      },
      monthly_emi: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
      },
      bank_fee_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: true,
      },
      total_upfront_cost: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
        comment: "Down payment + all fees",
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
    await queryInterface.addIndex("product_comparison_items", [
      "comparison_id",
    ]);
    await queryInterface.addIndex("product_comparison_items", [
      "lender_product_id",
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("product_comparison_items");
  },
};
