"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("offplan_units", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      unit_code: { type: Sequelize.STRING, allowNull: true },
      name: { type: Sequelize.STRING, allowNull: true },
      unit_type: { type: Sequelize.STRING, allowNull: true },
      subtype: { type: Sequelize.STRING, allowNull: true },
      floor: { type: Sequelize.STRING, allowNull: true },
      net_area_sqm: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      gross_area_sqm: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      price: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      currency: { type: Sequelize.STRING(3), allowNull: true },
      availability_status: {
        type: Sequelize.ENUM("available", "reserved", "sold", "offmarket"),
        defaultValue: "available",
      },
      bedrooms: { type: Sequelize.INTEGER, allowNull: true },
      bathrooms: { type: Sequelize.INTEGER, allowNull: true },
      layout: { type: Sequelize.STRING, allowNull: true },
      features: { type: Sequelize.JSONB, allowNull: true },
      images: { type: Sequelize.JSONB, allowNull: true },
      floorplan_url: { type: Sequelize.STRING, allowNull: true },
      brochure_url: { type: Sequelize.STRING, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("offplan_units", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "ounits_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("offplan_units", ["listing_id"]);
    await queryInterface.addIndex("offplan_units", ["unit_code"]);
    await queryInterface.addConstraint("offplan_units", {
      fields: ["listing_id", "unit_code"],
      type: "unique",
      name: "ounits_listing_unitcode_unique",
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("offplan_units");
  },
};
