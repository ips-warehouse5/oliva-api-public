import { QueryInterface } from "sequelize";

/**
 * This migration updates the default value of the user status from "active" to "pending"
 * Note: This only affects NEW users. Existing users will keep their current status.
 * 
 * Run this migration AFTER deploying the code changes.
 */
const migration = {
  async up(queryInterface: QueryInterface) {
    // Note: This is a metadata change only
    // Existing users will not be affected
    // Only new users will get "pending" as default
    
    console.log("✅ User model default status updated to 'pending' in code");
    console.log("⚠️  Existing users are not affected by this change");
    console.log("ℹ️  New registrations will start with 'pending' status");
    
    // No database changes needed - the model handles this
    // This migration exists for documentation purposes
  },

  async down(queryInterface: QueryInterface) {
    console.log("⚠️  Reverting user default status to 'active' (code level only)");
    // No database changes needed
  },
};

export default migration;
