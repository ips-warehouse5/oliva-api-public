'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('document_types', {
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
      category: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      icon: {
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
      }
    });

    // Add indexes
    await queryInterface.addIndex('document_types', ['code'], {
      unique: true,
      name: 'document_types_code_unique'
    });

    await queryInterface.addIndex('document_types', ['category'], {
      name: 'document_types_category_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('document_types');
  }
};
