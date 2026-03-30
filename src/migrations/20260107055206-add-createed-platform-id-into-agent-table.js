'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {


    await queryInterface.addColumn('developers', 'created_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });


    await queryInterface.addColumn('developers', 'updated_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });


    await queryInterface.addColumn('areas', 'created_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('areas', 'updated_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('agents', 'created_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('agents', 'updated_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });


    await queryInterface.addColumn('promotions', 'created_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('promotions', 'updated_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('listings', 'created_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('listings', 'updated_platform_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'platforms',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'SET NULL'
    });


  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('platforms');
    await queryInterface.removeColumn('developers', 'created_platform_id');
    await queryInterface.removeColumn('developers', 'updated_platform_id');
    await queryInterface.removeColumn('areas', 'created_platform_id');
    await queryInterface.removeColumn('areas', 'updated_platform_id');
    await queryInterface.removeColumn('agents', 'created_platform_id');
    await queryInterface.removeColumn('agents', 'updated_platform_id');
    await queryInterface.removeColumn('promotions', 'created_platform_id');
    await queryInterface.removeColumn('promotions', 'updated_platform_id');
    await queryInterface.removeColumn('listings', 'created_platform_id');
    await queryInterface.removeColumn('listings', 'updated_platform_id');
  }
};
