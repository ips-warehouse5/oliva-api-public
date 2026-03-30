'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('financing_feature_lang', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      financing_feature_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'financing_features',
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
      feature_text: {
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

    // Add unique constraint for financing_feature_id and lang_id combination
    await queryInterface.addIndex('financing_feature_lang', ['financing_feature_id', 'lang_id'], {
      unique: true,
      name: 'financing_feature_lang_financing_feature_id_lang_id_unique'
    });

    // Add individual indexes for foreign keys
    await queryInterface.addIndex('financing_feature_lang', ['financing_feature_id'], {
      name: 'financing_feature_lang_financing_feature_id_idx'
    });

    await queryInterface.addIndex('financing_feature_lang', ['lang_id'], {
      name: 'financing_feature_lang_lang_id_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('financing_feature_lang');
  }
};