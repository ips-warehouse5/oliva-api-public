module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("listing_closing", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      deposit_percent: {
        type: Sequelize.DECIMAL(8, 4),
        allowNull: true,
      },
      deposit_amount: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("listing_closing");
  },
};
