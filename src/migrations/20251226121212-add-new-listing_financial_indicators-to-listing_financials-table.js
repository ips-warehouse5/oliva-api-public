'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn('listing_financials', 'annual_net_income', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_financials', 'cash_on_cash', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });



    await queryInterface.addColumn('listing_financials', 'dscr', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });


  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listing_financials', 'annual_net_income');
    await queryInterface.removeColumn('listing_financials', 'cash_on_cash');
    await queryInterface.removeColumn('listing_financials', 'dscr');

  }
};
