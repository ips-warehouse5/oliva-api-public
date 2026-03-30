'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.removeIndex('developers', 'developers_email_unique');
    await queryInterface.sequelize.query(`
      ALTER TABLE developers
      DROP CONSTRAINT IF EXISTS developers_email_key;
    `);

    await queryInterface.changeColumn('developers', 'email', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {

    await queryInterface.changeColumn('developers', 'email', {
      type: Sequelize.STRING,
      allowNull: false,
    });


    await queryInterface.addIndex('developers', ['email'], {
      unique: true,
      name: 'developers_email_unique',
    });
  },
};
