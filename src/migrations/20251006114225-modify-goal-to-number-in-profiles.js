"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "profiles"
      ALTER COLUMN "goal" TYPE INTEGER
      USING goal::integer;
    `);
  },

  async down(queryInterface, Sequelize) {
    // revert back to STRING if you rollback
    await queryInterface.sequelize.query(`
      ALTER TABLE "profiles"
      ALTER COLUMN "goal" TYPE VARCHAR
      USING goal::text;
    `);
  },
};
