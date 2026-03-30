"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const table = "listing_addresses";

    // Ensure enum type exists (Postgres)
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'listing_addresses_location_accuracy') THEN
          CREATE TYPE listing_addresses_location_accuracy AS ENUM ('precise', 'approximate', 'centroid');
        END IF;
      END$$;
    `);

    // Add columns if missing (use safe ALTER IF NOT EXISTS blocks)
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='id'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "id" UUID PRIMARY KEY DEFAULT gen_random_uuid();
        END IF;
      END$$;
    `);

    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='listing_id'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "listing_id" UUID NOT NULL UNIQUE;
        END IF;
      END$$;
    `);

    const addNullable = async (col, sqlType) => {
      return queryInterface.sequelize.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='${table}' AND column_name='${col}'
          ) THEN
            ALTER TABLE "${table}" ADD COLUMN "${col}" ${sqlType};
          END IF;
        END$$;
      `);
    };

    // optional string/text columns
    await addNullable("address_line1", "VARCHAR");
    await addNullable("address_line2", "VARCHAR");
    await addNullable("country", "VARCHAR");
    await addNullable("state_province", "VARCHAR");
    await addNullable("city", "VARCHAR");
    await addNullable("district", "VARCHAR");
    await addNullable("postal_code", "VARCHAR");

    // geo_point jsonb
    await addNullable("geo_point", "JSONB");

    await addNullable("map_display_label", "VARCHAR");

    // enum-backed column: location_accuracy
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='location_accuracy'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "location_accuracy" listing_addresses_location_accuracy NOT NULL DEFAULT 'precise';
        END IF;
      END$$;
    `);

    await addNullable("neighborhood_id", "UUID");

    // timestamps
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='created_at'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();
        END IF;
      END$$;
    `);

    await addNullable("updated_at", "TIMESTAMP WITH TIME ZONE");
    await addNullable("deleted_at", "TIMESTAMP WITH TIME ZONE");

    // Add FK constraint to listings if missing
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint c
          JOIN pg_class t ON c.conrelid = t.oid
          WHERE t.relname = '${table}' AND c.conname = 'laddr_listing_fk'
        ) THEN
          ALTER TABLE "${table}" ADD CONSTRAINT laddr_listing_fk
            FOREIGN KEY ("listing_id") REFERENCES "listings" ("id") ON DELETE CASCADE;
        END IF;
      END$$;
    `);

    // Add index on neighborhood_id if not exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_indexes WHERE tablename='${table}' AND indexname='idx_listing_addresses_neighborhood_id'
        ) THEN
          CREATE INDEX idx_listing_addresses_neighborhood_id ON "${table}" ("neighborhood_id");
        END IF;
      END$$;
    `);
  },

  down: async (queryInterface, Sequelize) => {
    const table = "listing_addresses";

    // Remove index if exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_indexes WHERE tablename='${table}' AND indexname='idx_listing_addresses_neighborhood_id') THEN
          DROP INDEX idx_listing_addresses_neighborhood_id;
        END IF;
      END$$;
    `);

    // Remove FK constraint if exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_constraint c
          JOIN pg_class t ON c.conrelid = t.oid
          WHERE t.relname = '${table}' AND c.conname = 'laddr_listing_fk'
        ) THEN
          ALTER TABLE "${table}" DROP CONSTRAINT laddr_listing_fk;
        END IF;
      END$$;
    `);

    // Drop columns added by this migration if they exist (be careful in prod)
    const dropIfExists = async (col) => {
      await queryInterface.sequelize.query(`
        DO $$
        BEGIN
          IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name='${table}' AND column_name='${col}'
          ) THEN
            ALTER TABLE "${table}" DROP COLUMN "${col}";
          END IF;
        END$$;
      `);
    };

    await dropIfExists("deleted_at");
    await dropIfExists("updated_at");
    await dropIfExists("created_at");
    await dropIfExists("neighborhood_id");
    await dropIfExists("location_accuracy");
    await dropIfExists("map_display_label");
    await dropIfExists("geo_point");
    await dropIfExists("postal_code");
    await dropIfExists("district");
    await dropIfExists("city");
    await dropIfExists("state_province");
    await dropIfExists("country");
    await dropIfExists("address_line2");
    await dropIfExists("address_line1");

    // Note: dropping id or listing_id may be dangerous if table is already in use; skip dropping them.
    // Optionally drop enum type if no longer used
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'listing_addresses_location_accuracy') THEN
          -- only drop if no columns use it
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE udt_name = 'listing_addresses_location_accuracy'
          ) THEN
            DROP TYPE listing_addresses_location_accuracy;
          END IF;
        END IF;
      END$$;
    `);
  },
};
