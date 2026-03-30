'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('document_type_translations', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      document_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'document_types',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      lang_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'languages',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      name: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      help_text: {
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

    // Add unique composite index
    await queryInterface.addIndex('document_type_translations', ['document_type_id', 'lang_id'], {
      unique: true,
      name: 'document_type_translations_type_lang_unique'
    });

    // Add index on lang_id
    await queryInterface.addIndex('document_type_translations', ['lang_id'], {
      name: 'document_type_translations_lang_id_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('document_type_translations');
  }
};
