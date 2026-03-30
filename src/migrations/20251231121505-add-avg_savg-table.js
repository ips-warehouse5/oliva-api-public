'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('areas', 'avg_sell_price', {
      allowNull: true,
      type: Sequelize.DECIMAL(10, 2)
    });
    await queryInterface.addColumn('areas', 'avg_sell_price_status', {
      allowNull: true,
      type: Sequelize.STRING
    });
    await queryInterface.addColumn('areas', 'avg_rent_price', {
      allowNull: true,
      type: Sequelize.DECIMAL(10, 2)
    });
    await queryInterface.addColumn('areas', 'avg_rent_price_status', {
      allowNull: true,
      type: Sequelize.STRING
    });
    await queryInterface.addColumn('areas', 'avg_vacancy', {
      allowNull: true,
      type: Sequelize.DECIMAL(10, 2)
    });
    await queryInterface.addColumn('areas', 'avg_vacancy_status', {
      allowNull: true,
      type: Sequelize.STRING
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('areas', 'avg_sell_price');
    await queryInterface.removeColumn('areas', 'avg_sell_price_status');
    await queryInterface.removeColumn('areas', 'avg_rent_price');
    await queryInterface.removeColumn('areas', 'avg_rent_price_status');
    await queryInterface.removeColumn('areas', 'avg_vacancy');
    await queryInterface.removeColumn('areas', 'avg_vacancy_status');
  }
};
