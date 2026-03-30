'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('listings', 'agent_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'agents',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listings', 'agent_id');
  }
};
