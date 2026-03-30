'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('promotion_external_mappings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      promotion_id: {
        type: Sequelize.UUID,
        allowNull: true
      },
      source_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      platform_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'platforms',
          key: 'id'
        },
        onUpdate: 'NO ACTION',
        onDelete: 'SET NULL'
      },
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
    await queryInterface.dropTable('promotion_external_mappings');
  }
};
