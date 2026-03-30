"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("product_fee_defaults", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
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
      calc_method: {
        type: Sequelize.ENUM("flat", "percent", "formula"),
        allowNull: false,
      },
      amount_value: {
        type: Sequelize.DECIMAL(18, 4),
        allowNull: true,
      },
      formula_expr: {
        type: Sequelize.TEXT,
        allowNull: true,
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
    await queryInterface.addIndex("product_fee_defaults", [
      "lender_product_id",
    ]);
    await queryInterface.addIndex("product_fee_defaults", ["fee_code"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("product_fee_defaults");
  },
};
