'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lender_products_lang', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      lender_product_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'lender_products',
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
      marketing_title: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      marketing_bullets: {
        type: Sequelize.JSONB,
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

    // Add unique constraint for lender_product_id and lang_id combination
    await queryInterface.addIndex('lender_products_lang', ['lender_product_id', 'lang_id'], {
      unique: true,
      name: 'lender_products_lang_lender_product_id_lang_id_unique'
    });

    // Add individual indexes for foreign keys
    await queryInterface.addIndex('lender_products_lang', ['lender_product_id'], {
      name: 'lender_products_lang_lender_product_id_idx'
    });

    await queryInterface.addIndex('lender_products_lang', ['lang_id'], {
      name: 'lender_products_lang_lang_id_idx'
    });

    await queryInterface.addIndex('lender_products_lang', ['deleted_at'], {
      name: 'lender_products_lang_deleted_at_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('lender_products_lang');
  }
};