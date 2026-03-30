"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const table = "events";

    // Add created_at if it doesn't exist, default to NOW()
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='created_at'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();
        END IF;
      END$$;
    `);

    // Add updated_at if missing
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='updated_at'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "updated_at" TIMESTAMP WITH TIME ZONE NULL;
        END IF;
      END$$;
    `);

    // Add deleted_at if missing
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='deleted_at'
        ) THEN
          ALTER TABLE "${table}" ADD COLUMN "deleted_at" TIMESTAMP WITH TIME ZONE NULL;
        END IF;
      END$$;
    `);

    // Create index on ts if not exists
    await queryInterface.sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_events_ts ON "${table}" ("ts");
    `);

    // Backfill created_at from ts for existing rows
    // For very large tables you should replace this single update with a batched update process
    await queryInterface.sequelize.query(`
      UPDATE "${table}" SET created_at = ts WHERE created_at IS NULL;
    `);
  },

  down: async (queryInterface, Sequelize) => {
    const table = "events";

    // Drop index if exists
    await queryInterface.sequelize.query(`DROP INDEX IF EXISTS idx_events_ts;`);

    // Drop deleted_at if exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='deleted_at'
        ) THEN
          ALTER TABLE "${table}" DROP COLUMN "deleted_at";
        END IF;
      END$$;
    `);

    // Drop updated_at if exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='updated_at'
        ) THEN
          ALTER TABLE "${table}" DROP COLUMN "updated_at";
        END IF;
      END$$;
    `);

    // Drop created_at if exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='${table}' AND column_name='created_at'
        ) THEN
          ALTER TABLE "${table}" DROP COLUMN "created_at";
        END IF;
      END$$;
    `);
  },
};
