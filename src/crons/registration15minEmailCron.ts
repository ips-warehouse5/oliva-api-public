import * as cron from "node-cron";
import { processRegistrationEmailsForType } from "@/services/registrationEmailService";
import { REGISTRATION_EMAIL_TYPES } from "@/helpers/constants";

/**
 * Cron job to send 15-minute registration follow-up emails
 * Runs every 5 minutes to check for users who registered 15 minutes ago
 */
export const start15minEmailCron = () => {
  cron.schedule("*/5 * * * *", async () => {
    try {
      await processRegistrationEmailsForType(REGISTRATION_EMAIL_TYPES.FIFTEEN_MIN);
    } catch (error) {
      console.error("[CRON] 15min Email - Error:", error);
    }
  });

  console.log("✅ 15min registration email cron scheduled (runs every 5 minutes)");
};
