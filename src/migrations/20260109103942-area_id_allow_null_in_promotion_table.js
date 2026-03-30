'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('promotions', 'area_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'areas',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('promotions', 'area_id', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'areas',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });

  }
};
