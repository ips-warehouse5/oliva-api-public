'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lenders_lang', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      lender_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'lenders',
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
        allowNull: false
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

    // Add unique constraint for lender_id and lang_id combination
    await queryInterface.addIndex('lenders_lang', ['lender_id', 'lang_id'], {
      unique: true,
      name: 'lenders_lang_lender_id_lang_id_unique'
    });

    // Add individual indexes for foreign keys
    await queryInterface.addIndex('lenders_lang', ['lender_id'], {
      name: 'lenders_lang_lender_id_idx'
    });

    await queryInterface.addIndex('lenders_lang', ['lang_id'], {
      name: 'lenders_lang_lang_id_idx'
    });

    await queryInterface.addIndex('lenders_lang', ['deleted_at'], {
      name: 'lenders_lang_deleted_at_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('lenders_lang');
  }
};