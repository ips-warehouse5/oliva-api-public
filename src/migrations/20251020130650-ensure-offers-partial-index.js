"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.sequelize.transaction(async (transaction) => {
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
      await queryInterface.sequelize.query(
        `DROP INDEX IF EXISTS ux_offers_listing_buyer_active;`,
        { transaction }
      );
    });
  },
};
