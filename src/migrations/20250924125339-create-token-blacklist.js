"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("token_blacklist", {
      token: {
        type: Sequelize.TEXT,
        allowNull: false,
        primaryKey: true,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex("token_blacklist", ["expires_at"], {
      name: "idx_token_blacklist_expires_at",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("token_blacklist");
  },
};
