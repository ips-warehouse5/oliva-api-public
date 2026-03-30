'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('languages', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      code: {
        type: Sequelize.TEXT,
        allowNull: false,
        unique: true
      },
      name: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      native_name: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      is_default: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE
      }
    });

    // Add indexes
    await queryInterface.addIndex('languages', ['code'], {
      unique: true,
      name: 'languages_code_unique'
    });

    await queryInterface.addIndex('languages', ['is_default'], {
      name: 'languages_is_default_idx'
    });

    await queryInterface.addIndex('languages', ['is_active'], {
      name: 'languages_is_active_idx'
    });

    // Add constraint to ensure only one default language
    await queryInterface.addConstraint('languages', {
      fields: ['is_default'],
      type: 'check',
      name: 'languages_single_default_check',
      where: {
        is_default: true
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('languages');
  }
};