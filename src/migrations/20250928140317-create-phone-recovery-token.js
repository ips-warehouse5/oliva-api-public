"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("phone_recovery_tokens", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      token_hash: {
        type: Sequelize.STRING(128),
        allowNull: false,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      used_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("now"),
      },
    });

    // Index for fast lookup by token_hash
    await queryInterface.addIndex("phone_recovery_tokens", ["token_hash"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("phone_recovery_tokens");
  },
};
