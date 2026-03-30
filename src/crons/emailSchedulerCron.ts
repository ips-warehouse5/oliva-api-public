import * as cron from "node-cron";
import { processDueEmails } from "@/services/scheduledEmailService";

/**
 * Email Scheduler Cron
 * Runs every 30 seconds to check for and send due registration emails
 * 
 * This single cron handles all registration emails for all users
 * - Checks database for emails where scheduled_at <= NOW
 * - Sends emails exactly when they're due
 * - Handles server crashes automatically (emails persist in database)
 * - Processes in batches to avoid overload
 */
export const startEmailSchedulerCron = () => {
  // Run every 30 seconds for better timing accuracy
  cron.schedule("*/30 * * * * *", async () => {
    try {
      await processDueEmails();
    } catch (error) {
      console.error("[CRON] Email Scheduler - Error:", error);
    }
  });

  console.log("✅ Email scheduler cron initialized (runs every 30 seconds)");
};
