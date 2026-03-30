import { QueryInterface } from 'sequelize';

const migration = {
  async up(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET access_status = false 
      WHERE access_status IS NULL;
    `);
  },

  async down(queryInterface: QueryInterface) {
    // No down migration needed as we're just setting default values
    return Promise.resolve();
  },
};

export default migration;