import { startEmailSchedulerCron } from "./emailSchedulerCron";
import { startSitemapPingCron } from "./sitemapPingCron";

const runCrons = () => {
  try {
    // Email scheduler cron (handles all registration emails)
    startEmailSchedulerCron();

    // Sitemap ping cron job
    startSitemapPingCron();

    console.log("✅ All cron jobs initialized successfully");
  } catch (error) {
    console.log("Something went wrong with crons ", error);
  }
};

runCrons();
