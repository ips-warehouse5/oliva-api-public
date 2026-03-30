import * as cron from "node-cron";
import { processRecoveryEmails } from "@/services/registrationEmailService";

/**
 * Recovery cron job to catch missed registration emails
 * Runs every hour to find and send emails that were missed due to:
 * - Server downtime
 * - Failed email sends
 * - Any other edge cases
 * 
 * This ensures 100% delivery reliability
 */
export const startRecoveryEmailCron = () => {
  cron.schedule("0 * * * *", async () => {
    try {
    //   console.log(
    //     `[CRON] Recovery Email - Started at ${new Date().toISOString()}`
    //   );
      await processRecoveryEmails();
    //   console.log(
    //     `[CRON] Recovery Email - Completed at ${new Date().toISOString()}`
    //   );
    } catch (error) {
      console.error("[CRON] Recovery Email - Error:", error);
    }
  });

  console.log("✅ Recovery email cron scheduled (runs every 1 hour)");
};
