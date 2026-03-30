'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn('listings', 'developer_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'developers',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });

    await queryInterface.addColumn('listings', 'area_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'areas',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });

    await queryInterface.addColumn('listings', 'promotion_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'promotions',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });



  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('listings', 'developer_id');
    await queryInterface.removeColumn('listings', 'area_id');
    await queryInterface.removeColumn('listings', 'promotion_id');
  }
};
