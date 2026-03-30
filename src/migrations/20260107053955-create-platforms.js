'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('platforms', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      short_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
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

    await queryInterface.bulkInsert('platforms', [
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'Admin',
        short_name: 'ADMIN',
        description: 'Internal admin platform',
        type: 'INTERNAL',
        is_active: true,
        created_at: new Date(),
      },
      {
        id: Sequelize.literal('uuid_generate_v4()'),
        name: 'BeHome',
        short_name: 'BEHOME',
        description: 'External BeHome integration',
        type: 'EXTERNAL',
        is_active: true,
        created_at: new Date(),
      },
    ]);


  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('platforms');

  }
};
