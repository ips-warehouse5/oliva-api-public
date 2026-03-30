'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('listings', 'asking_price', {
      type: Sequelize.DECIMAL(20, 2),
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('listings', 'asking_price', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  }
};
