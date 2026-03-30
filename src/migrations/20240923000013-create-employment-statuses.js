'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employment_statuses', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
        comment: 'Machine-readable code (e.g., EMPLOYED, SELF_EMPLOYED)',
      },
      label: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: 'UI display text (e.g., Employed, Self Employed)',
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'Whether this employment status is active',
      },
      sort_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'Display order in dropdown',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Soft delete timestamp',
      },
    });

    // Add indexes
    await queryInterface.addIndex('employment_statuses', ['code'], {
      name: 'idx_employment_statuses_code',
      unique: true,
    });

    await queryInterface.addIndex('employment_statuses', ['is_active'], {
      name: 'idx_employment_statuses_is_active',
    });

    await queryInterface.addIndex('employment_statuses', ['sort_order'], {
      name: 'idx_employment_statuses_sort_order',
    });

    await queryInterface.addIndex('employment_statuses', ['deleted_at'], {
      name: 'idx_employment_statuses_deleted_at',
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop indexes first
    await queryInterface.removeIndex('employment_statuses', 'idx_employment_statuses_code');
    await queryInterface.removeIndex('employment_statuses', 'idx_employment_statuses_is_active');
    await queryInterface.removeIndex('employment_statuses', 'idx_employment_statuses_sort_order');
    await queryInterface.removeIndex('employment_statuses', 'idx_employment_statuses_deleted_at');

    // Drop table
    await queryInterface.dropTable('employment_statuses');
  },
};