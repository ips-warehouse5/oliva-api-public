import * as cron from "node-cron";
import { processRegistrationEmailsForType } from "@/services/registrationEmailService";
import { REGISTRATION_EMAIL_TYPES } from "@/helpers/constants";

/**
 * Cron job to send 1-day registration follow-up emails
 * Runs every 30 minutes to check for users who registered 1 day ago
 */
export const start1dayEmailCron = () => {
  cron.schedule("*/30 * * * *", async () => {
    try {
      await processRegistrationEmailsForType(REGISTRATION_EMAIL_TYPES.ONE_DAY);
    } catch (error) {
      console.error("[CRON] 1day Email - Error:", error);
    }
  });

  console.log("✅ 1day registration email cron scheduled (runs every 30 minutes)");
};
