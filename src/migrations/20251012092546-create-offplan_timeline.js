"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("offplan_timeline", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      announce_date: { type: Sequelize.DATE, allowNull: true },
      sales_date: { type: Sequelize.DATE, allowNull: true },
      delivery_date: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("offplan_timeline", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "otime_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("offplan_timeline", ["listing_id"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("offplan_timeline");
  },
};
