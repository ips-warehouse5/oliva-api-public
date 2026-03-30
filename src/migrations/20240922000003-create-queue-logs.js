'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('queue_logs', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      queue_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      process_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('INPROCESS', 'SUCCESS', 'FAILED'),
        allowNull: false,
        defaultValue: 'INPROCESS',
      },
      data: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      error: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      ended_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop table (this will also drop enum automatically in Postgres)
    await queryInterface.dropTable('queue_logs');

    // Cleanup ENUM type in Postgres if needed
    if (queryInterface.sequelize.getDialect() === 'postgres') {
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_queue_logs_status";');
    }
  },
};