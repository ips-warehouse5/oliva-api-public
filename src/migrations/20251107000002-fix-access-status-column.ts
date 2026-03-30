import { QueryInterface } from 'sequelize';

const migration = {
  async up(queryInterface: QueryInterface) {
    // Drop the existing column
    await queryInterface.sequelize.query(`
      ALTER TABLE users DROP COLUMN IF EXISTS access_status;
    `);

    // Add the column back with proper default and constraints
    await queryInterface.sequelize.query(`
      ALTER TABLE users ADD COLUMN access_status boolean NOT NULL DEFAULT false;
    `);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE users DROP COLUMN IF EXISTS access_status;
    `);
  },
};

export default migration;