"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listing_media", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      photos: { type: Sequelize.JSONB, allowNull: true },
      video_links: { type: Sequelize.JSONB, allowNull: true },
      floorplans: { type: Sequelize.JSONB, allowNull: true },
      investment_memo: { type: Sequelize.TEXT, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex("listing_media", ["listing_id"]);
    await queryInterface.addConstraint("listing_media", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "lm_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listing_media");
  },
};
