'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('financing_features', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      financing_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'financing_types',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      sort_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0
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

    // Add index for financing_type_id
    await queryInterface.addIndex('financing_features', ['financing_type_id'], {
      name: 'financing_features_financing_type_id_idx'
    });

    // Add index for sort_order
    await queryInterface.addIndex('financing_features', ['sort_order'], {
      name: 'financing_features_sort_order_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('financing_features');
  }
};