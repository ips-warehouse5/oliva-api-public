import * as cron from "node-cron";
import axios from "axios";
import envs from "@/utils/envConfig";

/**
 * Cron job to ping the sitemap endpoint
 * Runs every 3 days
 */
export function startSitemapPingCron() {
  // Schedule: Run at 00:00 (midnight) every 3 days
  cron.schedule("0 0 */3 * *", async () => {
    try {
      console.log("[CRON] Sitemap Ping - Starting...");
      const response = await axios.get(`${envs.STAGING_API_URL}/api/ping-sitemap`);
      console.log("[CRON] Sitemap Ping - Success:", response.status);
    } catch (error) {
      console.error("[CRON] Sitemap Ping - Error:", error);
    }
  });
  console.log("✅ Sitemap ping cron initialized (runs every 3 days at midnight)");
}
