'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn('listings', 'built_up_area', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
    await queryInterface.addColumn('listings', 'beds', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('listing_addresses', 'latitude', {
      type: Sequelize.DECIMAL(10, 7),
      allowNull: true,
    });

    await queryInterface.addColumn('listing_addresses', 'longitude', {
      type: Sequelize.DECIMAL(10, 7),
      allowNull: true,
    });



    await queryInterface.addColumn('listings', 'advisors_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'advisors',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });


    await queryInterface.addColumn('listings', 'permit_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'ded', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'rera', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'brn', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('listings', 'tracking_code', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listings', 'built_up_area');
    await queryInterface.removeColumn('listings', 'beds');
    await queryInterface.removeColumn('listing_addresses', 'latitude');
    await queryInterface.removeColumn('listing_addresses', 'longitude');
    await queryInterface.removeColumn('listings', 'advisors_id');
    await queryInterface.removeColumn('listings', 'permit_number');
    await queryInterface.removeColumn('listings', 'ded');
    await queryInterface.removeColumn('listings', 'rera');
    await queryInterface.removeColumn('listings', 'brn');
    await queryInterface.removeColumn('listings', 'tracking_code');
  }
};
