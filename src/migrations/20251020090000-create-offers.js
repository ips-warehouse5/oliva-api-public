"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      // create offers table
      await queryInterface.createTable(
        "offers",
        {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            allowNull: false,
            primaryKey: true,
          },
          listing_id: {
            type: Sequelize.UUID,
            allowNull: false,
          },
          buyer_id: {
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
            type: Sequelize.ENUM(
              "SUBMITTED",
              "UNDER_REVIEW",
              "ACCEPTED",
              "COUNTERED",
              "DECLINED",
              "WITHDRAWN",
              "EXPIRED"
            ),
            allowNull: false,
            defaultValue: "SUBMITTED",
          },
          offer_metadata: {
            type: Sequelize.JSONB,
            allowNull: true,
          },
          is_active: {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: true,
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

      // Add FK constraints only if referenced tables exist to avoid ordering issues
      await queryInterface.sequelize.query(
        `
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = 'listings'
          ) THEN
            IF NOT EXISTS (
              SELECT 1 FROM pg_constraint c
              JOIN pg_class t ON c.conrelid = t.oid
              WHERE t.relname = 'offers' AND c.conname = 'fk_offers_listing'
            ) THEN
              ALTER TABLE offers
              ADD CONSTRAINT fk_offers_listing FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE RESTRICT ON UPDATE CASCADE;
            END IF;
          END IF;
        END$$;
      `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = 'users'
          ) THEN
            IF NOT EXISTS (
              SELECT 1 FROM pg_constraint c
              JOIN pg_class t ON c.conrelid = t.oid
              WHERE t.relname = 'offers' AND c.conname = 'fk_offers_buyer'
            ) THEN
              ALTER TABLE offers
              ADD CONSTRAINT fk_offers_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE;
            END IF;
          END IF;
        END$$;
      `,
        { transaction }
      );

      // indexes
      await queryInterface.addIndex("offers", ["listing_id"], {
        name: "idx_offers_listing_id",
        transaction,
      });
      await queryInterface.addIndex("offers", ["buyer_id"], {
        name: "idx_offers_buyer_id",
        transaction,
      });
      await queryInterface.addIndex("offers", ["status"], {
        name: "idx_offers_status",
        transaction,
      });

      // partial unique index for active offers (safe creation)
      await queryInterface.sequelize.query(
        `
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_class c
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE c.relkind = 'i' AND c.relname = 'ux_offers_listing_buyer_active'
          ) THEN
            CREATE UNIQUE INDEX ux_offers_listing_buyer_active
              ON offers (listing_id, buyer_id)
              WHERE is_active = TRUE;
          END IF;
        END$$;
      `,
        { transaction }
      );
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
      // drop partial index if present
      await queryInterface.sequelize
        .query(`DROP INDEX IF EXISTS ux_offers_listing_buyer_active;`, {
          transaction,
        })
        .catch(() => {});
      await queryInterface
        .removeIndex("offers", "idx_offers_status", { transaction })
        .catch(() => {});
      await queryInterface
        .removeIndex("offers", "idx_offers_buyer_id", { transaction })
        .catch(() => {});
      await queryInterface
        .removeIndex("offers", "idx_offers_listing_id", { transaction })
        .catch(() => {});

      // drop constraints if present
      await queryInterface.sequelize
        .query(
          `
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM pg_constraint c
            JOIN pg_class t ON c.conrelid = t.oid
            WHERE t.relname = 'offers' AND c.conname = 'fk_offers_buyer'
          ) THEN
            ALTER TABLE offers DROP CONSTRAINT fk_offers_buyer;
          END IF;
          IF EXISTS (
            SELECT 1 FROM pg_constraint c
            JOIN pg_class t ON c.conrelid = t.oid
            WHERE t.relname = 'offers' AND c.conname = 'fk_offers_listing'
          ) THEN
            ALTER TABLE offers DROP CONSTRAINT fk_offers_listing;
          END IF;
        END$$;
      `,
          { transaction }
        )
        .catch(() => {});

      // drop table
      await queryInterface.dropTable("offers", { transaction });
      // drop enum type if exists (offer statuses)
      await queryInterface.sequelize
        .query(
          `
        DO $$ BEGIN
          IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_offers_status') THEN
            -- Sequelize created enum name can differ; this is a best-effort safe no-op
            -- leave enum cleanup to DB admins if needed
            NULL;
          END IF;
        END$$;
      `,
          { transaction }
        )
        .catch(() => {});
    });
  },
};
