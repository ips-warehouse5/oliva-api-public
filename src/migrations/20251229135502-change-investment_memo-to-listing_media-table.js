'use strict';


module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE listing_media
      ALTER COLUMN investment_memo
      TYPE JSONB
      USING investment_memo::jsonb;
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE listing_media
      ALTER COLUMN investment_memo
      TYPE TEXT
      USING investment_memo::text;
    `);
  }
};

