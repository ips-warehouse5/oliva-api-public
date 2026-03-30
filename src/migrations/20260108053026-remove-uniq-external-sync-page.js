'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeConstraint(
      'external_sync_pages',
      'uniq_external_sync_page'
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addConstraint('external_sync_pages', {
      fields: ['source_name', 'sync_type', 'page_number'],
      type: 'unique',
      name: 'uniq_external_sync_page',
    });
  }
};
