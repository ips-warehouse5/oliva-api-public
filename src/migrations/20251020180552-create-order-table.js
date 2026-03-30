"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("orders", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
        allowNull: false,
      },
      closing_process_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      buyer_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      items: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      subtotal: {
        type: Sequelize.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0,
      },
      total: {
        type: Sequelize.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0,
      },
      currency: {
        type: Sequelize.STRING(8),
        allowNull: false,
        defaultValue: "INR",
      },
      metadata: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      idempotency_key: {
        type: Sequelize.STRING(128),
        allowNull: true,
        unique: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addIndex("orders", ["closing_process_id"]);
    await queryInterface.addIndex("orders", ["buyer_id"]);
    await queryInterface.addIndex("orders", ["idempotency_key"], {
      unique: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("orders");
  },
};
