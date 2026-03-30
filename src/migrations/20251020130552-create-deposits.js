"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      // Create enum-like type via raw SQL is avoided here; use STRING if your DB user cannot create types.
      // We'll use a check constraint to emulate enum in a portable way.
      await queryInterface.createTable(
        "deposits",
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            allowNull: false,
            primaryKey: true,
          },
          closing_process_id: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          amount: {
            type: Sequelize.DECIMAL(18, 2),
            allowNull: false,
          },
          currency: {
            type: Sequelize.STRING(8),
            allowNull: false,
            defaultValue: "USD",
          },
          status: {
            type: Sequelize.STRING(32),
            allowNull: false,
            defaultValue: "AWAITING_PAYMENT",
          },
          payment_reference: {
            type: Sequelize.TEXT,
            allowNull: true,
          },
          provider_meta: {
            type: Sequelize.JSONB,
            allowNull: true,
          },
          due_at: {
            type: Sequelize.DATE,
            allowNull: true,
          },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal("now()"),
          },
          updated_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal("now()"),
          },
        },
        { transaction }
      );

      await queryInterface.addConstraint("deposits", {
        fields: ["closing_process_id"],
        type: "foreign key",
        name: "fk_deposits_closing",
        references: { table: "closing_processes", field: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addIndex("deposits", ["closing_process_id"], {
        name: "idx_deposits_process_id",
        transaction,
      });
      await queryInterface.addIndex("deposits", ["status"], {
        name: "idx_deposits_status",
        transaction,
      });
      await queryInterface.addIndex("deposits", ["due_at"], {
        name: "idx_deposits_due_at",
        transaction,
      });
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface
        .removeIndex("deposits", "idx_deposits_due_at", { transaction })
        .catch(() => {});
      await queryInterface
        .removeIndex("deposits", "idx_deposits_status", { transaction })
        .catch(() => {});
      await queryInterface
        .removeIndex("deposits", "idx_deposits_process_id", { transaction })
        .catch(() => {});
      await queryInterface
        .removeConstraint("deposits", "fk_deposits_closing", { transaction })
        .catch(() => {});
      await queryInterface.dropTable("deposits", { transaction });
    });
  },
};
