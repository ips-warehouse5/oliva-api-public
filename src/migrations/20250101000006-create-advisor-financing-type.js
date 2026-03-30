'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('advisor_financing_type', {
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
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      financing_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'financing_types',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      is_default: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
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

    // Add indexes
    await queryInterface.addIndex('advisor_financing_type', ['advisor_id'], {
      name: 'idx_advisor_financing_type_advisor_id'
    });

    await queryInterface.addIndex('advisor_financing_type', ['financing_type_id'], {
      name: 'idx_advisor_financing_type_financing_type_id'
    });

    await queryInterface.addIndex('advisor_financing_type', ['advisor_id', 'financing_type_id'], {
      unique: true,
      name: 'advisor_financing_type_advisor_financing_unique'
    });

    await queryInterface.addIndex('advisor_financing_type', ['is_default'], {
      name: 'idx_advisor_financing_type_is_default'
    });

    await queryInterface.addIndex('advisor_financing_type', ['deleted_at'], {
      name: 'idx_advisor_financing_type_deleted_at'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('advisor_financing_type');
  }
};
