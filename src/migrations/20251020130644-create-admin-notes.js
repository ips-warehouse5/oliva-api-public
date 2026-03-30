"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "admin_notes",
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
          author_id: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          content: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          visibility: {
            type: Sequelize.STRING(16),
            allowNull: false,
            defaultValue: "internal",
          },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal("now()"),
          },
        },
        { transaction }
      );

      await queryInterface.addConstraint("admin_notes", {
        fields: ["closing_process_id"],
        type: "foreign key",
        name: "fk_adminnotes_process",
        references: { table: "closing_processes", field: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addConstraint("admin_notes", {
        fields: ["author_id"],
        type: "foreign key",
        name: "fk_adminnotes_author",
        references: { table: "users", field: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addIndex("admin_notes", ["closing_process_id"], {
        name: "idx_adminnotes_process_id",
        transaction,
      });
      await queryInterface.addIndex("admin_notes", ["author_id"], {
        name: "idx_adminnotes_author_id",
        transaction,
      });
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface
        .removeIndex("admin_notes", "idx_adminnotes_author_id", { transaction })
        .catch(() => {});
      await queryInterface
        .removeIndex("admin_notes", "idx_adminnotes_process_id", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("admin_notes", "fk_adminnotes_author", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("admin_notes", "fk_adminnotes_process", {
          transaction,
        })
        .catch(() => {});
      await queryInterface.dropTable("admin_notes", { transaction });
    });
  },
};
