"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("down_payment_rules", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      lender_product_id: {
        type: Sequelize.UUID,
        allowNull: true, // match model
        references: { model: "lender_products", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      financing_type_id: {
        type: Sequelize.UUID, // FIX: use Sequelize, not DataTypes
        allowNull: true,
        references: { model: "financing_types", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      country_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "countries", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      city_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "cities", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
        comment: "Null means country-level rule",
      },
      residence_status_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        references: { model: "residence_statuses", key: "code" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      base_percentage: { type: Sequelize.DECIMAL(6, 3), allowNull: false },
      price_threshold: { type: Sequelize.DECIMAL(18, 2) },
      additional_percentage_over_threshold: { type: Sequelize.DECIMAL(6, 3) },
      property_count_threshold: { type: Sequelize.INTEGER },
      additional_percentage_for_multiple: { type: Sequelize.DECIMAL(6, 3) },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn("NOW") },
      updated_at: { type: Sequelize.DATE },
      deleted_at: { type: Sequelize.DATE },
    });

    // Basic indexes
    await queryInterface.addIndex("down_payment_rules", ["lender_product_id"]);
    await queryInterface.addIndex("down_payment_rules", ["financing_type_id"]); // add missing index
    await queryInterface.addIndex("down_payment_rules", ["country_id"]);
    await queryInterface.addIndex("down_payment_rules", ["city_id"]);
    await queryInterface.addIndex("down_payment_rules", ["residence_status_code"]);
    await queryInterface.addIndex("down_payment_rules", ["is_active"]);

    // ❗️Unique logic: separate country-level vs city-level, and lender vs type
    // Postgres partial unique indexes (best practice with soft-delete)
    // COUNTRY-LEVEL (city_id IS NULL)
    await queryInterface.addIndex(
      "down_payment_rules",
      ["lender_product_id", "country_id", "residence_status_code"],
      {
        name: "dpr_uq_lender_country_status_countrylvl_active",
        unique: true,
        where: {
          city_id: null,
          is_active: true,
          deleted_at: null,
        },
      }
    );
    await queryInterface.addIndex(
      "down_payment_rules",
      ["financing_type_id", "country_id", "residence_status_code"],
      {
        name: "dpr_uq_type_country_status_countrylvl_active",
        unique: true,
        where: {
          city_id: null,
          is_active: true,
          deleted_at: null,
        },
      }
    );

    // CITY-LEVEL (city_id IS NOT NULL)
    await queryInterface.addIndex(
      "down_payment_rules",
      ["lender_product_id", "city_id", "residence_status_code"],
      {
        name: "dpr_uq_lender_city_status_citylvl_active",
        unique: true,
        where: {
          city_id: { [Sequelize.Op.ne]: null },
          is_active: true,
          deleted_at: null,
        },
      }
    );
    await queryInterface.addIndex(
      "down_payment_rules",
      ["financing_type_id", "city_id", "residence_status_code"],
      {
        name: "dpr_uq_type_city_status_citylvl_active",
        unique: true,
        where: {
          city_id: { [Sequelize.Op.ne]: null },
          is_active: true,
          deleted_at: null,
        },
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("down_payment_rules");
  },
};