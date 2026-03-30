"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Rename `markets` → `cities`
    await queryInterface.renameColumn("profiles", "markets", "cities");

    // Add missing fields
    await queryInterface.addColumn("profiles", "cash_available", {
      type: Sequelize.DECIMAL,
      allowNull: true,
    });

    await queryInterface.addColumn("profiles", "ltv_cap", {
      type: Sequelize.DECIMAL,
      allowNull: true,
    });

    await queryInterface.addColumn("profiles", "goal", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("profiles", "horizon", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    // Rollback: drop new columns
    await queryInterface.removeColumn("profiles", "cash_available");
    await queryInterface.removeColumn("profiles", "ltv_cap");
    await queryInterface.removeColumn("profiles", "goal");
    await queryInterface.removeColumn("profiles", "horizon");

    // Rename `cities` back to `markets`
    await queryInterface.renameColumn("profiles", "cities", "markets");
  },
};
