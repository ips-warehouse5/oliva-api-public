'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('resale_listing_details');

    // Add standardized property fields
    if (!tableDesc.area_sqm) {
      await queryInterface.addColumn('resale_listing_details', 'area_sqm', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Standardized area field (replaces built_up_area)'
      });
    }

    if (!tableDesc.bedrooms) {
      await queryInterface.addColumn('resale_listing_details', 'bedrooms', {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Standardized bedrooms field (replaces beds)'
      });
    }

    if (!tableDesc.price) {
      await queryInterface.addColumn('resale_listing_details', 'price', {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: true,
        comment: 'Standardized price field (replaces property_price)'
      });
    }

    if (!tableDesc.price_currency) {
      await queryInterface.addColumn('resale_listing_details', 'price_currency', {
        type: Sequelize.STRING(3),
        allowNull: true,
        defaultValue: 'USD',
        comment: 'Price currency for consistency with offplan'
      });
    }

    // Copy data from old fields to new standardized fields
    if (tableDesc.built_up_area && tableDesc.area_sqm) {
      await queryInterface.sequelize.query(`
        UPDATE resale_listing_details 
        SET area_sqm = built_up_area 
        WHERE built_up_area IS NOT NULL
      `);
    }

    if (tableDesc.beds && tableDesc.bedrooms) {
      await queryInterface.sequelize.query(`
        UPDATE resale_listing_details 
        SET bedrooms = beds 
        WHERE beds IS NOT NULL
      `);
    }

    if (tableDesc.property_price && tableDesc.price) {
      await queryInterface.sequelize.query(`
        UPDATE resale_listing_details 
        SET price = property_price 
        WHERE property_price IS NOT NULL
      `);
    }

    // Set default currency
    if (tableDesc.price_currency) {
      await queryInterface.sequelize.query(`
        UPDATE resale_listing_details 
        SET price_currency = 'USD' 
        WHERE price_currency IS NULL
      `);
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('resale_listing_details');

    // Remove new standardized fields
    if (tableDesc.price_currency) {
      await queryInterface.removeColumn('resale_listing_details', 'price_currency');
    }

    if (tableDesc.price) {
      await queryInterface.removeColumn('resale_listing_details', 'price');
    }

    if (tableDesc.bedrooms) {
      await queryInterface.removeColumn('resale_listing_details', 'bedrooms');
    }

    if (tableDesc.area_sqm) {
      await queryInterface.removeColumn('resale_listing_details', 'area_sqm');
    }
  }
};
