'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn('area_metrics', 'areaId', 'area_id');
    await queryInterface.renameColumn('area_metrics', 'unitType', 'unit_type');
    await queryInterface.renameColumn('area_metrics', 'avgSellPrice', 'avg_sell_price');
    await queryInterface.renameColumn('area_metrics', 'avgRentPrice', 'avg_rent_price');
    await queryInterface.renameColumn('area_metrics', 'avgOccupancy', 'avg_occupancy');

    await queryInterface.addIndex('area_metrics', ['unit_type'], {
      name: 'area_metrics_unit_type_idx',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn('area_metrics', 'area_id', 'areaId');
    await queryInterface.renameColumn('area_metrics', 'unit_type', 'unitType');
    await queryInterface.renameColumn('area_metrics', 'avg_sell_price', 'avgSellPrice');
    await queryInterface.renameColumn('area_metrics', 'avg_rent_price', 'avgRentPrice');
    await queryInterface.renameColumn('area_metrics', 'avg_occupancy', 'avgOccupancy');
  }
};
