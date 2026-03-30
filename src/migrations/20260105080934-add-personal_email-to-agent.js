'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn('agents', 'personal_email', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('agents', 'personal_phone_number', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('agents', 'properties_ids', {
      type: Sequelize.JSONB,
      allowNull: true
    });
    await queryInterface.addColumn('agents', 'calendly_link', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('agents', 'broker_card_number', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('agents', 'broker_card_expiration_date', {
      type: Sequelize.STRING,
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {

    await queryInterface.removeColumn('agents', 'personal_email');
    await queryInterface.removeColumn('agents', 'personal_phone_number');
    await queryInterface.removeColumn('agents', 'assigned_properties');
    await queryInterface.removeColumn('agents', 'calendly_link');
    await queryInterface.removeColumn('agents', 'broker_card_number');
    await queryInterface.removeColumn('agents', 'broker_card_expiration_date');
  }
};
