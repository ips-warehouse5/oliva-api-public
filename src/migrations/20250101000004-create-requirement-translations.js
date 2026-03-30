'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('requirement_translations', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      requirement_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'financing_document_requirements',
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
      help_text: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      validation_message: {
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
    await queryInterface.addIndex('requirement_translations', ['requirement_id', 'lang_id'], {
      unique: true,
      name: 'requirement_translations_req_lang_unique'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('requirement_translations');
  }
};
