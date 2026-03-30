'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('listing_fees', 'property_management_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'repairs_unkeep_reserve', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'sinking_fund_reserve', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'landlord_insurance', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'vacation_period_utilities', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'land_department_transfer_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'brokerage_intermediation_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });


    await queryInterface.addColumn('listing_fees', 'morgage_relesase_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'land_department_title_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'property_valuation_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'mortgage_pre_approval_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'mortgage_processing_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'mortgage_registration_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_fees', 'oliva_intermediation_fee', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });


  },

  async down(queryInterface, Sequelize) {

  }
};
