'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE promotions
      ALTER COLUMN area_id DROP NOT NULL;
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE promotions
      ALTER COLUMN area_id SET NOT NULL;
    `);
  },
};
