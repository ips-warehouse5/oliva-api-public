"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listings", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        allowNull: false,
        primaryKey: true,
      },
      name: { type: Sequelize.STRING, allowNull: false },
      status: {
        type: Sequelize.ENUM("draft", "published", "archived"),
        defaultValue: "draft",
      },
      type: { type: Sequelize.ENUM("RESALE", "OFF_PLAN"), allowNull: false },
      currency: { type: Sequelize.STRING(3), allowNull: true },
      locales_enabled: { type: Sequelize.JSONB, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex("listings", ["type"]);
    await queryInterface.addIndex("listings", ["status"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listings");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_listings_status";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_listings_type";'
    );
  },
};
