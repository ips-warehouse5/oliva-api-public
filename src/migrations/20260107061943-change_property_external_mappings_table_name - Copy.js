'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameTable('property_external_refs', 'property_external_mappings');
    await queryInterface.removeColumn('property_external_mappings', 'source_name');

    await queryInterface.addColumn('property_external_mappings', 'platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('property_external_mappings', 'external_property_numeric_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

  },

  async down(queryInterface, Sequelize) {

  }
};
