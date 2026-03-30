"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("location_fee_rules", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      financing_type_id: {
        type: Sequelize.UUID,
        allowNull: true, // allow lender OR type
        references: { model: "financing_types", key: "id" },
      },
      lender_product_id: {
        type: Sequelize.UUID,
        allowNull: true,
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
      city_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "cities",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      calc_method: {
        type: Sequelize.ENUM("flat", "percent", "formula"),
        allowNull: false,
      },
      percentage_rate: {
        type: Sequelize.DECIMAL(6, 4),
        allowNull: true,
        comment: "For percentage part of formula (e.g., 0.02 for 2%)",
      },
      fixed_amount: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: true,
        comment: "For fixed part of formula (e.g., 1000 AED)",
      },
      formula_expr: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      currency: {
        type: Sequelize.STRING(3),
        defaultValue: "AED",
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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

    // Add unique constraint
    await queryInterface.addConstraint("location_fee_rules", {
      fields: ["lender_product_id", "financing_type_id", "fee_code", "city_id"],
      type: "unique",
      name: "unique_product_fee_city",
    });

    // Add indexes
    await queryInterface.addIndex("location_fee_rules", ["financing_type_id"]);
    await queryInterface.addIndex("location_fee_rules", ["lender_product_id"]);
    await queryInterface.addIndex("location_fee_rules", ["city_id"]);
    await queryInterface.addIndex("location_fee_rules", ["fee_code"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("location_fee_rules");
  },
};
