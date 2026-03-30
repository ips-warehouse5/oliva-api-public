import * as cron from "node-cron";
import { processAllRegistrationEmails } from "@/services/registrationEmailService";

/**
 * Cron job to send registration follow-up emails
 * Runs every 5 minutes to check for users who need emails
 */
export const startRegistrationEmailCron = () => {
  // Run every 5 minutes: */5 * * * *
  cron.schedule("* * * * *", async () => {
    try {
      console.log(
        `[CRON] Registration Email Cron - Started at ${new Date().toISOString()}`
      );
      await processAllRegistrationEmails();
      console.log(
        `[CRON] Registration Email Cron - Completed at ${new Date().toISOString()}`
      );
    } catch (error) {
      console.error(
        "[CRON] Registration Email Cron - Error:",
        error
      );
    }
  });

  console.log(
    "✅ Registration email cron job scheduled (runs every 5 minutes)"
  );
};
