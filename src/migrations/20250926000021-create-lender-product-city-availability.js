"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("lender_product_city_availability", {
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
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      city_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "cities",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      country_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "countries",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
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
    });

    // Unique constraint to prevent duplicate lender_product + city + country combinations
    await queryInterface.addConstraint("lender_product_city_availability", {
      fields: ["lender_product_id", "city_id", "country_id"],
      type: "unique",
      name: "unique_lender_product_city_country_availability",
    });

    // Indexes for better query performance
    await queryInterface.addIndex("lender_product_city_availability", ["lender_product_id"]);
    await queryInterface.addIndex("lender_product_city_availability", ["city_id"]);
    await queryInterface.addIndex("lender_product_city_availability", ["country_id"]);
    await queryInterface.addIndex("lender_product_city_availability", ["is_active"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("lender_product_city_availability");
  },
};
