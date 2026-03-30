import cron from "node-cron";
import { runBehomesSync } from "../workers/BehomesWorker";

cron.schedule(
    process.env.BEHOMES_OFFPLAN_CRON || "0 */6 * * *",
    async () => {

        await runBehomesSync("offplan");

    }
);

cron.schedule(
    process.env.BEHOMES_RESALE_CRON || "30 2 * * *",
    async () => {
        await runBehomesSync("resale");
    }
);
