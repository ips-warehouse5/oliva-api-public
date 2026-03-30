'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lenders', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      name: {
        type: Sequelize.TEXT,
        allowNull: false,
        unique: true
      },
      logo_asset_url: {
        type: Sequelize.TEXT,
        allowNull: true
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
    await queryInterface.addIndex('lenders', ['name'], {
      unique: true,
      name: 'lenders_name_unique'
    });

    await queryInterface.addIndex('lenders', ['deleted_at'], {
      name: 'lenders_deleted_at_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('lenders');
  }
};