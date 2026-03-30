"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "action_logs",
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            allowNull: false,
            primaryKey: true,
          },
          closing_process_id: {
            type: Sequelize.UUID,
            allowNull: true,
          },
          actor_id: {
            type: Sequelize.UUID,
            allowNull: true,
          },
          actor_role: {
            type: Sequelize.STRING(32),
            allowNull: true,
          },
          action_type: {
            type: Sequelize.STRING(128),
            allowNull: false,
          },
          payload: {
            type: Sequelize.JSONB,
            allowNull: true,
          },
          idempotency_key: {
            type: Sequelize.STRING(128),
            allowNull: true,
          },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal("now()"),
          },
        },
        { transaction }
      );

      await queryInterface.addConstraint("action_logs", {
        fields: ["closing_process_id"],
        type: "foreign key",
        name: "fk_actionlogs_closing",
        references: { table: "closing_processes", field: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addConstraint("action_logs", {
        fields: ["actor_id"],
        type: "foreign key",
        name: "fk_actionlogs_actor",
        references: { table: "users", field: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addIndex("action_logs", ["closing_process_id"], {
        name: "idx_actionlogs_process_id",
        transaction,
      });
      await queryInterface.addIndex("action_logs", ["actor_id"], {
        name: "idx_actionlogs_actor_id",
        transaction,
      });
      await queryInterface.addIndex("action_logs", ["action_type"], {
        name: "idx_actionlogs_action_type",
        transaction,
      });
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface
        .removeIndex("action_logs", "idx_actionlogs_action_type", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("action_logs", "idx_actionlogs_actor_id", { transaction })
        .catch(() => {});
      await queryInterface
        .removeIndex("action_logs", "idx_actionlogs_process_id", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("action_logs", "fk_actionlogs_actor", { transaction })
        .catch(() => {});
      await queryInterface
        .removeConstraint("action_logs", "fk_actionlogs_closing", {
          transaction,
        })
        .catch(() => {});
      await queryInterface.dropTable("action_logs", { transaction });
    });
  },
};
