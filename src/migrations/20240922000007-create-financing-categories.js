"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("financing_categories", {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      slug: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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

    // Add index for is_active
    await queryInterface.addIndex("financing_categories", ["is_active"], {
      name: "financing_categories_is_active_idx",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("financing_categories");
  },
};
