'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('offplan_project_details');

    // Add handover_date if it doesn't exist
    if (!tableDesc.handover_date) {
      await queryInterface.addColumn('offplan_project_details', 'handover_date', {
        type: Sequelize.DATEONLY,
        allowNull: true,
        comment: 'Expected handover date (YYYY-MM-DD)'
      });
    }

    // Add handover_quarter if it doesn't exist
    if (!tableDesc.handover_quarter) {
      await queryInterface.addColumn('offplan_project_details', 'handover_quarter', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Quarter format like "Q4 2024"'
      });
    }

    // Add construction_status if it doesn't exist
    if (!tableDesc.construction_status) {
      await queryInterface.addColumn('offplan_project_details', 'construction_status', {
        type: Sequelize.ENUM('planning', 'under_construction', 'completed', 'delayed'),
        allowNull: true,
        defaultValue: 'under_construction'
      });
    }

    // Add representative_area_sqm if it doesn't exist
    if (!tableDesc.representative_area_sqm) {
      await queryInterface.addColumn('offplan_project_details', 'representative_area_sqm', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Representative area in square meters for property card display'
      });
    }

    // Add representative_bedrooms if it doesn't exist
    if (!tableDesc.representative_bedrooms) {
      await queryInterface.addColumn('offplan_project_details', 'representative_bedrooms', {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Representative number of bedrooms for property card display'
      });
    }

    // Add starting_price if it doesn't exist
    if (!tableDesc.starting_price) {
      await queryInterface.addColumn('offplan_project_details', 'starting_price', {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: true,
        comment: 'Starting price for property card display'
      });
    }

    // Add price_currency if it doesn't exist
    if (!tableDesc.price_currency) {
      await queryInterface.addColumn('offplan_project_details', 'price_currency', {
        type: Sequelize.STRING(3),
        allowNull: true,
        defaultValue: 'USD',
        comment: 'Currency code for pricing (USD, AED, etc.)'
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('offplan_project_details');

    if (tableDesc.price_currency) {
      await queryInterface.removeColumn('offplan_project_details', 'price_currency');
    }

    if (tableDesc.starting_price) {
      await queryInterface.removeColumn('offplan_project_details', 'starting_price');
    }

    if (tableDesc.representative_bedrooms) {
      await queryInterface.removeColumn('offplan_project_details', 'representative_bedrooms');
    }

    if (tableDesc.representative_area_sqm) {
      await queryInterface.removeColumn('offplan_project_details', 'representative_area_sqm');
    }

    if (tableDesc.construction_status) {
      await queryInterface.removeColumn('offplan_project_details', 'construction_status');
    }

    if (tableDesc.handover_quarter) {
      await queryInterface.removeColumn('offplan_project_details', 'handover_quarter');
    }

    if (tableDesc.handover_date) {
      await queryInterface.removeColumn('offplan_project_details', 'handover_date');
    }
  }
};
