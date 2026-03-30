"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("comparison_fee_breakdown", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      comparison_item_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "product_comparison_items",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      fee_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        references: {
          model: "product_fee_kinds",
          key: "code",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      amount_value: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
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
    await queryInterface.addIndex("comparison_fee_breakdown", [
      "comparison_item_id",
    ]);
    await queryInterface.addIndex("comparison_fee_breakdown", ["fee_code"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("comparison_fee_breakdown");
  },
};
