import { QueryInterface, DataTypes } from 'sequelize';

const migration = {
  async up(queryInterface: QueryInterface) {
    // First add the column allowing NULL
    await queryInterface.addColumn('users', 'access_status', {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    });

    // Update all existing records to false
    await queryInterface.sequelize.query(`
      UPDATE users SET access_status = false WHERE access_status IS NULL;
    `);

    // Now alter the column to set NOT NULL and default value
    await queryInterface.changeColumn('users', 'access_status', {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeColumn('users', 'access_status');
  },
};

export default migration;