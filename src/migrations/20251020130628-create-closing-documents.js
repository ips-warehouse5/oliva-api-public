"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "closing_documents",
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
          type: {
            type: Sequelize.STRING(32),
            allowNull: false,
          },
          uploaded_by: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          url: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          name: {
            type: Sequelize.TEXT,
            allowNull: true,
          },
          status: {
            type: Sequelize.STRING(32),
            allowNull: false,
            defaultValue: "UPLOADED",
          },
          provider_meta: {
            type: Sequelize.JSONB,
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

      await queryInterface.addConstraint("closing_documents", {
        fields: ["closing_process_id"],
        type: "foreign key",
        name: "fk_closingdocuments_closing",
        references: { table: "closing_processes", field: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addConstraint("closing_documents", {
        fields: ["uploaded_by"],
        type: "foreign key",
        name: "fk_closingdocuments_uploaded_by",
        references: { table: "users", field: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addIndex(
        "closing_documents",
        ["closing_process_id"],
        { name: "idx_closingdocuments_process_id", transaction }
      );
      await queryInterface.addIndex("closing_documents", ["uploaded_by"], {
        name: "idx_closingdocuments_uploaded_by",
        transaction,
      });
      await queryInterface.addIndex("closing_documents", ["type", "status"], {
        name: "idx_closingdocuments_type_status",
        transaction,
      });
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface
        .removeIndex("closing_documents", "idx_closingdocuments_type_status", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("closing_documents", "idx_closingdocuments_uploaded_by", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("closing_documents", "idx_closingdocuments_process_id", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint(
          "closing_documents",
          "fk_closingdocuments_uploaded_by",
          { transaction }
        )
        .catch(() => {});
      await queryInterface
        .removeConstraint("closing_documents", "fk_closingdocuments_closing", {
          transaction,
        })
        .catch(() => {});
      await queryInterface.dropTable("closing_documents", { transaction });
    });
  },
};
