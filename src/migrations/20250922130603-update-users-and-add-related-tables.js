"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add new columns to users
    await queryInterface.addColumn("users", "first_name", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn("users", "last_name", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn("users", "password", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn("users", "profile_picture", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // PROFILES table
    await queryInterface.createTable("profiles", {
      user_id: {
        type: Sequelize.UUID,
        primaryKey: true,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      budget_min: { type: Sequelize.DECIMAL },
      budget_max: { type: Sequelize.DECIMAL },
      monthly_limit: { type: Sequelize.DECIMAL },
      markets: { type: Sequelize.JSONB },
      exp_level: { type: Sequelize.STRING },
      locale: { type: Sequelize.STRING },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: { type: Sequelize.DATE },
    });

    // AUTH_EVENTS table
    await queryInterface.createTable("auth_events", {
      id: { type: Sequelize.BIGINT, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      type: { type: Sequelize.STRING, allowNull: false },
      ip: { type: Sequelize.STRING },
      ua: { type: Sequelize.STRING },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("auth_events");
    await queryInterface.dropTable("mfa");
    await queryInterface.dropTable("profiles");

    await queryInterface.removeColumn("users", "first_name");
    await queryInterface.removeColumn("users", "last_name");
    await queryInterface.removeColumn("users", "password");
    await queryInterface.removeColumn("users", "profile_picture");
  },
};
