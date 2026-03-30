'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('external_sync_pages', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      job_id: {
        type: Sequelize.UUID,
        allowNull: true
      },
      source_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      sync_type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      page_number: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false
      },
      records_count: Sequelize.INTEGER,
      error: Sequelize.TEXT,
      started_at: Sequelize.DATE,
      finished_at: Sequelize.DATE,
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      }
    });

    await queryInterface.addConstraint('external_sync_pages', {
      fields: ['source_name', 'sync_type', 'page_number'],
      type: 'unique',
      name: 'uniq_external_sync_page'
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('external_sync_pages');
  }
};
