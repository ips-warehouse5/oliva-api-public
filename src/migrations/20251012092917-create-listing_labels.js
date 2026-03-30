"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listing_labels", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      label_key: { type: Sequelize.STRING, allowNull: false },
      label_value: { type: Sequelize.STRING, allowNull: false },
      rule_version: { type: Sequelize.STRING, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
    });
    await queryInterface.addConstraint("listing_labels", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "llabels_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("listing_labels", ["listing_id"]);
    await queryInterface.addIndex("listing_labels", ["label_key"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listing_labels");
  },
};
