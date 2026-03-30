'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('property_external_refs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      property_id: {
        type: Sequelize.UUID,
        allowNull: false
      },
      source_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      external_property_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      external_payload: {
        type: Sequelize.JSONB
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      }
    });

    await queryInterface.addConstraint('property_external_refs', {
      fields: ['source_name', 'external_property_id'],
      type: 'unique',
      name: 'uniq_property_external'
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('property_external_refs');
  }
};
