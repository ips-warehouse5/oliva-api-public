'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn('promotion_external_mappings', 'source_name');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('promotion_external_mappings', 'source_name', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: null,
    });
  }
};
