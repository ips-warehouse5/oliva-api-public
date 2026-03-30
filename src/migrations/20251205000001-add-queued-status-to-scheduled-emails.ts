import { QueryInterface } from "sequelize";

export default {
  up: async (queryInterface: QueryInterface): Promise<void> => {
    // Alter the enum to add 'queued' status
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_scheduled_registration_emails_status" 
      ADD VALUE IF NOT EXISTS 'queued' AFTER 'pending';
    `);
  },

  down: async (queryInterface: QueryInterface): Promise<void> => {
    // Note: PostgreSQL doesn't support removing enum values easily
    // This would require recreating the enum type
    console.log("Cannot easily remove enum value in PostgreSQL. Manual intervention required if rollback is needed.");
  },
};
