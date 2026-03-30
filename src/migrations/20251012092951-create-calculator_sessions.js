"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Ensure uuid extension exists (id generation)
    await queryInterface.sequelize.query(
      'CREATE EXTENSION IF NOT EXISTS "pgcrypto";'
    );

    await queryInterface.createTable("calculator_sessions", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        allowNull: false,
        primaryKey: true,
      },
      listing_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      input_json: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      output_json: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      saved_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      committed_by: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      committed_at: {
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
        allowNull: true,
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
    await queryInterface.addIndex("calculator_sessions", ["listing_id"]);
    await queryInterface.addIndex("calculator_sessions", ["user_id"]);

    const tableExists = await queryInterface.sequelize.query(
      `SELECT to_regclass('public.listings') IS NOT NULL as exists;`
    );
    const exists =
      tableExists &&
      tableExists[0] &&
      tableExists[0][0] &&
      tableExists[0][0].exists;

    if (exists) {
      await queryInterface.addConstraint("calculator_sessions", {
        fields: ["listing_id"],
        type: "foreign key",
        name: "calc_sessions_listing_fk",
        references: {
          table: "listings",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    } else {
      console.warn(
        "calculator_sessions: listings table not present; FK constraint skipped. Add FK in a later migration."
      );
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      await queryInterface.removeConstraint(
        "calculator_sessions",
        "calc_sessions_listing_fk"
      );
    } catch (err) {}

    await queryInterface.dropTable("calculator_sessions");
  },
};
