'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('listings', 'annual_net_income', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'annual_net_yield', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'cash_on_cash', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'dscr', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'break_even_rent', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'irr_5yr', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'equity_multiple', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'total_cash_day_one', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'total_cost_including_interest', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listings', 'annual_net_income');
    await queryInterface.removeColumn('listings', 'annual_net_yield');
    await queryInterface.removeColumn('listings', 'cash_on_cash');
    await queryInterface.removeColumn('listings', 'dscr');
    await queryInterface.removeColumn('listings', 'break_even_rent');
    await queryInterface.removeColumn('listings', 'irr_5yr');
    await queryInterface.removeColumn('listings', 'equity_multiple');
    await queryInterface.removeColumn('listings', 'total_cash_day_one');
    await queryInterface.removeColumn('listings', 'total_cost_including_interest');
  }
};
