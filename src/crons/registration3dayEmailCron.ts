import * as cron from "node-cron";
import { processRegistrationEmailsForType } from "@/services/registrationEmailService";
import { REGISTRATION_EMAIL_TYPES } from "@/helpers/constants";

/**
 * Cron job to send 3-day registration incomplete emails
 * Runs every 1 hour to check for users who registered 3 days ago
 */
export function start3dayEmailCron() {
  cron.schedule("0 * * * *", async () => {
    try {
      await processRegistrationEmailsForType(REGISTRATION_EMAIL_TYPES.THREE_DAY);
    } catch (error) {
      console.error("[CRON] 3day Email - Error:", error);
    }
  });
  console.log("✅ 3-day registration email cron initialized (runs every 1 hour)");
}
