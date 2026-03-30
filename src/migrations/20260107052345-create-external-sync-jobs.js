'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('external_sync_jobs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      source_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      sync_type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false
      },
      started_at: Sequelize.DATE,
      finished_at: Sequelize.DATE,
      error: Sequelize.TEXT,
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
  },

  async down(queryInterface) {
    await queryInterface.dropTable('external_sync_jobs');
  }
};
