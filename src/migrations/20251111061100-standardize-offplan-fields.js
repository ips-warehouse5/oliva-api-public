'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('offplan_project_details');

    // Add location fields for consistency with resale
    if (!tableDesc.country) {
      await queryInterface.addColumn('offplan_project_details', 'country', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Country name for location consistency with resale'
      });
    }

    if (!tableDesc.city) {
      await queryInterface.addColumn('offplan_project_details', 'city', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'City name for location consistency with resale'
      });
    }

    if (!tableDesc.district) {
      await queryInterface.addColumn('offplan_project_details', 'district', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'District name for location consistency with resale'
      });
    }

    // Add standardized property fields
    if (!tableDesc.area_sqm) {
      await queryInterface.addColumn('offplan_project_details', 'area_sqm', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Standardized area field (replaces representative_area_sqm)'
      });
    }

    if (!tableDesc.bedrooms) {
      await queryInterface.addColumn('offplan_project_details', 'bedrooms', {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Standardized bedrooms field (replaces representative_bedrooms)'
      });
    }

    if (!tableDesc.total_rooms) {
      await queryInterface.addColumn('offplan_project_details', 'total_rooms', {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Total rooms for consistency with resale'
      });
    }

    if (!tableDesc.price) {
      await queryInterface.addColumn('offplan_project_details', 'price', {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: true,
        comment: 'Standardized price field (replaces starting_price)'
      });
    }

    // Copy data from old fields to new standardized fields
    if (tableDesc.representative_area_sqm && tableDesc.area_sqm) {
      await queryInterface.sequelize.query(`
        UPDATE offplan_project_details 
        SET area_sqm = representative_area_sqm 
        WHERE representative_area_sqm IS NOT NULL
      `);
    }

    if (tableDesc.representative_bedrooms && tableDesc.bedrooms) {
      await queryInterface.sequelize.query(`
        UPDATE offplan_project_details 
        SET bedrooms = representative_bedrooms 
        WHERE representative_bedrooms IS NOT NULL
      `);
    }

    if (tableDesc.starting_price && tableDesc.price) {
      await queryInterface.sequelize.query(`
        UPDATE offplan_project_details 
        SET price = starting_price 
        WHERE starting_price IS NOT NULL
      `);
    }

    // Set total_rooms = bedrooms for now (can be updated later)
    if (tableDesc.bedrooms) {
      await queryInterface.sequelize.query(`
        UPDATE offplan_project_details 
        SET total_rooms = bedrooms 
        WHERE bedrooms IS NOT NULL
      `);
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('offplan_project_details');

    // Remove new standardized fields
    if (tableDesc.price) {
      await queryInterface.removeColumn('offplan_project_details', 'price');
    }

    if (tableDesc.total_rooms) {
      await queryInterface.removeColumn('offplan_project_details', 'total_rooms');
    }

    if (tableDesc.bedrooms) {
      await queryInterface.removeColumn('offplan_project_details', 'bedrooms');
    }

    if (tableDesc.area_sqm) {
      await queryInterface.removeColumn('offplan_project_details', 'area_sqm');
    }

    // Remove location fields
    if (tableDesc.district) {
      await queryInterface.removeColumn('offplan_project_details', 'district');
    }

    if (tableDesc.city) {
      await queryInterface.removeColumn('offplan_project_details', 'city');
    }

    if (tableDesc.country) {
      await queryInterface.removeColumn('offplan_project_details', 'country');
    }
  }
};
