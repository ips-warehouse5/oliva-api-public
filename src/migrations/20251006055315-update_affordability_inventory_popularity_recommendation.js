"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    // === AffordabilityBand ===
    // Example: add a new column
    await queryInterface.addColumn("affordability_bands", "new_column", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // === Inventory ===
    await queryInterface.addColumn("inventory", "new_column", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // === Popularity ===
    await queryInterface.addColumn("popularity", "new_column", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // === RecommendationFeed ===
    await queryInterface.addColumn("recommendation_feed", "new_column", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Reverse changes made in up()
    await queryInterface.removeColumn("affordability_bands", "new_column");
    await queryInterface.removeColumn("inventory", "new_column");
    await queryInterface.removeColumn("popularity", "new_column");
    await queryInterface.removeColumn("recommendation_feed", "new_column");

    // Add reverse operations for other tables
  },
};
