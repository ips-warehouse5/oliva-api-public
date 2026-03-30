'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameColumn('listings', 'ded', 'ded_registration_number');
    await queryInterface.renameColumn('listings', 'brn', 'brn_number');
    await queryInterface.renameColumn('listings', 'rera', 'rera_registration_number');
    await queryInterface.renameColumn('listings', 'tracking_code', 'trakeshi_permit');

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.renameColumn('listings', 'ded_registration_number', 'ded');
    await queryInterface.renameColumn('listings', 'brn_number', 'brn');
    await queryInterface.renameColumn('listings', 'rera_registration_number', 'rera');
    await queryInterface.renameColumn('listings', 'trakeshi_permit', 'tracking_code');
  }
};
