"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "closing_processes",
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            allowNull: false,
            primaryKey: true,
          },
          flow_type: {
            type: Sequelize.STRING(32),
            allowNull: false,
            defaultValue: "CASH_BUYER",
          },
          offer_id: {
            type: Sequelize.UUID,
            allowNull: true,
          },
          listing_id: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          buyer_id: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          current_phase: {
            type: Sequelize.STRING(64),
            allowNull: false,
          },
          current_status: {
            type: Sequelize.STRING(64),
            allowNull: false,
          },
          deadline_at: {
            type: Sequelize.DATE,
            allowNull: true,
          },
          metadata: {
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

      await queryInterface.addConstraint("closing_processes", {
        fields: ["offer_id"],
        type: "foreign key",
        name: "fk_closing_offers",
        references: { table: "offers", field: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addConstraint("closing_processes", {
        fields: ["listing_id"],
        type: "foreign key",
        name: "fk_closing_listing",
        references: { table: "listings", field: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addConstraint("closing_processes", {
        fields: ["buyer_id"],
        type: "foreign key",
        name: "fk_closing_buyer",
        references: { table: "users", field: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
        transaction,
      });

      await queryInterface.addIndex("closing_processes", ["listing_id"], {
        name: "idx_closing_listing_id",
        transaction,
      });
      await queryInterface.addIndex("closing_processes", ["buyer_id"], {
        name: "idx_closing_buyer_id",
        transaction,
      });
      await queryInterface.sequelize.query(
        `CREATE INDEX IF NOT EXISTS idx_closing_phase_status ON closing_processes (current_phase, current_status) WHERE current_status NOT IN ('COMPLETED','TERMINATED','EXPIRED');`,
        { transaction }
      );
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize
        .query(`DROP INDEX IF EXISTS idx_closing_phase_status;`, {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("closing_processes", "idx_closing_buyer_id", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("closing_processes", "idx_closing_listing_id", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("closing_processes", "fk_closing_buyer", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("closing_processes", "fk_closing_listing", {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeConstraint("closing_processes", "fk_closing_offers", {
          transaction,
        })
        .catch(() => {});
      await queryInterface.dropTable("closing_processes", { transaction });
    });
  },
};
