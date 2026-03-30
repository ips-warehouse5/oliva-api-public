"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listing_seo", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      slug: { type: Sequelize.STRING, allowNull: true },
      meta_title: { type: Sequelize.STRING, allowNull: true },
      meta_description: { type: Sequelize.TEXT, allowNull: true },
      canonical_url: { type: Sequelize.STRING, allowNull: true },
      schema_json_ld: { type: Sequelize.JSONB, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("listing_seo", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "lseo_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("listing_seo", ["listing_id"]);
    await queryInterface.addIndex("listing_seo", ["slug"], {
      unique: true,
      where: { deleted_at: null },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listing_seo");
  },
};
