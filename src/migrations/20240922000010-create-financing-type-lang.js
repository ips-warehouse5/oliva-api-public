'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('financing_type_lang', {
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
      title: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      description: {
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

    // Add unique constraint for financing_type_id and lang_id combination
    await queryInterface.addIndex('financing_type_lang', ['financing_type_id', 'lang_id'], {
      unique: true,
      name: 'financing_type_lang_financing_type_id_lang_id_unique'
    });

    // Add individual indexes for foreign keys
    await queryInterface.addIndex('financing_type_lang', ['financing_type_id'], {
      name: 'financing_type_lang_financing_type_id_idx'
    });

    await queryInterface.addIndex('financing_type_lang', ['lang_id'], {
      name: 'financing_type_lang_lang_id_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('financing_type_lang');
  }
};