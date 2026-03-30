'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('advisor_translations', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      advisor_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'advisors',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      lang_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'languages',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      title: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      headline_kpi: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      bio: {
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

    // Add unique constraint for advisor_id + lang_id
    await queryInterface.addIndex('advisor_translations', ['advisor_id', 'lang_id'], {
      unique: true,
      name: 'idx_advisor_translations_advisor_lang'
    });

    // Add index for lang_id
    await queryInterface.addIndex('advisor_translations', ['lang_id'], {
      name: 'idx_advisor_translations_language'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('advisor_translations');
  }
};
