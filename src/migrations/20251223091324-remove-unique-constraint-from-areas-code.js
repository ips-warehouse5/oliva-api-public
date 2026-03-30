'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeIndex('areas', 'areas_code_unique');

    await queryInterface.removeConstraint('areas', 'areas_code_key');
  },

  async down(queryInterface, Sequelize) {
    // Re-add UNIQUE CONSTRAINT
    await queryInterface.addConstraint('areas', {
      fields: ['code'],
      type: 'unique',
      name: 'areas_code_key',
    });

    // Re-add UNIQUE INDEX
    await queryInterface.addIndex('areas', ['code'], {
      unique: true,
      name: 'areas_code_unique',
    });
  },
};
