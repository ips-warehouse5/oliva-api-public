"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("neighborhood_insights", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      neighborhood_id: { type: Sequelize.UUID, allowNull: false },
      avg_price_sqm: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      avg_rent: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      avg_vacancy_days: { type: Sequelize.INTEGER, allowNull: true },
      comps_json: { type: Sequelize.JSONB, allowNull: true },
      deep_dive_json: { type: Sequelize.JSONB, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex("neighborhood_insights", ["neighborhood_id"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("neighborhood_insights");
  },
};
