'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listings', 'cash_on_cash');
    await queryInterface.removeColumn('listings', 'dscr');
    await queryInterface.removeColumn('listings', 'break_even_rent');
    await queryInterface.removeColumn('listings', 'irr_5yr');
    await queryInterface.removeColumn('listings', 'equity_multiple');
    await queryInterface.removeColumn('listings', 'total_cash_day_one');
    await queryInterface.removeColumn('listings', 'total_cost_including_interest');


    await queryInterface.addColumn('listing_financials', 'break_even_rent', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_financials', 'irr_5yr', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });



    await queryInterface.addColumn('listing_financials', 'total_cash_day_one', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_financials', 'total_cost_including_interest', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listing_financials', 'break_even_rent');
    await queryInterface.removeColumn('listing_financials', 'irr_5yr');
    await queryInterface.removeColumn('listing_financials', 'total_cash_day_one');
    await queryInterface.removeColumn('listing_financials', 'total_cost_including_interest');
  }
};
