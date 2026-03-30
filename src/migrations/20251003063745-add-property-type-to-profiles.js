"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add property_type column
    await queryInterface.addColumn("profiles", "property_type", {
      type: Sequelize.STRING,
      allowNull: true, // optional, change to false if required
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("profiles", "property_type");
  },
};
