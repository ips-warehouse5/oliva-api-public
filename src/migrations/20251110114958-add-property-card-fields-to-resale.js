'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('resale_listing_details');

    // Add total_rooms if it doesn't exist
    if (!tableDesc.total_rooms) {
      await queryInterface.addColumn('resale_listing_details', 'total_rooms', {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Total number of rooms (bedrooms + living rooms) for property card display'
      });
    }

    // Add property_price if it doesn't exist
    if (!tableDesc.property_price) {
      await queryInterface.addColumn('resale_listing_details', 'property_price', {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: true,
        comment: 'Property price for property card display'
      });
    }

    // Add price_currency if it doesn't exist
    if (!tableDesc.price_currency) {
      await queryInterface.addColumn('resale_listing_details', 'price_currency', {
        type: Sequelize.STRING(3),
        allowNull: true,
        defaultValue: 'USD',
        comment: 'Currency code for pricing (USD, AED, etc.)'
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('resale_listing_details');

    if (tableDesc.price_currency) {
      await queryInterface.removeColumn('resale_listing_details', 'price_currency');
    }

    if (tableDesc.property_price) {
      await queryInterface.removeColumn('resale_listing_details', 'property_price');
    }

    if (tableDesc.total_rooms) {
      await queryInterface.removeColumn('resale_listing_details', 'total_rooms');
    }
  }
};
