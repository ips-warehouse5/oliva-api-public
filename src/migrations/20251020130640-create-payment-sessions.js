"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "payment_sessions",
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            allowNull: false,
            primaryKey: true,
          },
          deposit_id: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          provider: {
            type: Sequelize.STRING(64),
            allowNull: false,
          },
          session_payload: {
            type: Sequelize.JSONB,
            allowNull: true,
          },
          status: {
            type: Sequelize.STRING(64),
            allowNull: true,
          },
          expires_at: {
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

      await queryInterface.addConstraint("payment_sessions", {
        fields: ["deposit_id"],
        type: "foreign key",
        name: "fk_paymentsession_deposit",
        references: { table: "deposits", field: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addIndex("payment_sessions", ["deposit_id"], {
        name: "idx_paymentsession_deposit_id",
        transaction,
      });
      await queryInterface.addIndex("payment_sessions", ["provider"], {
        name: "idx_paymentsession_provider",
        transaction,
      });
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface
        .removeIndex("payment_sessions", "idx_paymentsession_provider", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("payment_sessions", "idx_paymentsession_deposit_id", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("payment_sessions", "fk_paymentsession_deposit", {
          transaction,
        })
        .catch(() => {});
      await queryInterface.dropTable("payment_sessions", { transaction });
    });
  },
};
