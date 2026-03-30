"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // inventory table
    await queryInterface.createTable("inventory", {
      listing_id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },
      project_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      market: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      typology: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      yield_min: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      yield_max: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "available",
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    // events table
    await queryInterface.createTable("events", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      type: {
        type: Sequelize.ENUM(
          "viewed",
          "shortlisted",
          "dismissed",
          "clicked_contact"
        ),
        allowNull: false,
      },
      listing_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "inventory", key: "listing_id" },
        onDelete: "CASCADE",
      },
      ts: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    // recommendation_feed table
    await queryInterface.createTable("recommendation_feed", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      payload_hash: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      result: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      ttl: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 60, // seconds
      },
    });

    // popularity table
    await queryInterface.createTable("popularity", {
      listing_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "inventory", key: "listing_id" },
        onDelete: "CASCADE",
      },
      score: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      window: {
        type: Sequelize.STRING,
        allowNull: false,
        comment: "time window e.g. 7d, 30d",
      },
    });

    // affordability_bands table
    await queryInterface.createTable("affordability_bands", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      min_price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      max_price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      computed_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("affordability_bands");
    await queryInterface.dropTable("popularity");
    await queryInterface.dropTable("recommendation_feed");
    await queryInterface.dropTable("events");
    await queryInterface.dropTable("inventory");
  },
};
