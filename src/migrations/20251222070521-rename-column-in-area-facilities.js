'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn('area_facilities', 'areaId', 'area_id');

    await queryInterface.addIndex('area_facilities', ['name'], {
      name: 'area_facilities_name_idx',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn('area_facilities', 'area_id', 'areaId');
  }
};
