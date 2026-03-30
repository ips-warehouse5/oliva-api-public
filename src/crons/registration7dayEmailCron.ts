import * as cron from "node-cron";
import { processRegistrationEmailsForType } from "@/services/registrationEmailService";
import { REGISTRATION_EMAIL_TYPES } from "@/helpers/constants";

/**
 * Cron job to send 7-day registration follow-up emails
 * Runs every 2 hours to check for users who registered 7 days ago
 */
export const start7dayEmailCron = () => {
  cron.schedule("0 */2 * * *", async () => {
    try {
      await processRegistrationEmailsForType(REGISTRATION_EMAIL_TYPES.SEVEN_DAY);
    } catch (error) {
      console.error("[CRON] 7day Email - Error:", error);
    }
  });

  console.log("✅ 7day registration email cron scheduled (runs every 2 hours)");
};
