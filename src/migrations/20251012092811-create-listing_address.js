"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listing_addresses", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false, unique: true },
      address_line1: { type: Sequelize.STRING, allowNull: true },
      address_line2: { type: Sequelize.STRING, allowNull: true },
      country: { type: Sequelize.STRING, allowNull: true },
      state_province: { type: Sequelize.STRING, allowNull: true },
      city: { type: Sequelize.STRING, allowNull: true },
      district: { type: Sequelize.STRING, allowNull: true },
      postal_code: { type: Sequelize.STRING, allowNull: true },
      geo_point: { type: Sequelize.JSONB, allowNull: true },
      map_display_label: { type: Sequelize.STRING, allowNull: true },
      location_accuracy: {
        type: Sequelize.ENUM("precise", "approximate", "centroid"),
        defaultValue: "precise",
      },
      neighborhood_id: { type: Sequelize.UUID, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("listing_addresses", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "laddr_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("listing_addresses", ["neighborhood_id"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listing_addresses");
  },
};
