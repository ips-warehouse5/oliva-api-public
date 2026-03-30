import { v4 as uuidv4 } from "uuid";
import { findAllFinancingRecommendations } from "@/repositories/FinancingRecommendationsRepository";
import { findAllLenderProducts } from "@/repositories/LenderProductsRepository";
import {
  bulkCreateFinancingRecoItems,
  createFinancingRecoItem,
} from "@/repositories/FinancingRecoItemsRepository";

type SeedOpts = {
  perReco?: number; // items per recommendation (default 2)
  maxRecos?: number; // sample count of recommendations (0 = all)
  maxProducts?: number; // sample count of lender products (0 = all)
  dryRun?: boolean;
};

const DEFAULTS: Required<SeedOpts> = {
  perReco: 2,
  maxRecos: 0,
  maxProducts: 0,
  dryRun: false,
};

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const seedFinancingRecoItems = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding FinancingRecoItems: perReco=${cfg.perReco} maxRecos=${cfg.maxRecos} maxProducts=${cfg.maxProducts} dryRun=${cfg.dryRun}`
  );

  const recosResp = await findAllFinancingRecommendations({
    where: { deleted_at: null },
    ...(cfg.maxRecos > 0 ? { limit: cfg.maxRecos } : {}),
  });
  const productsResp = await findAllLenderProducts({
    where: { deleted_at: null },
    ...(cfg.maxProducts > 0 ? { limit: cfg.maxProducts } : {}),
  });

  const recos = Array.isArray(recosResp) ? recosResp : recosResp?.rows ?? [];
  const products = Array.isArray(productsResp)
    ? productsResp
    : productsResp?.rows ?? [];

  if (!recos.length) {
    console.log("→ No financing recommendations found; aborting seeder");
    return;
  }
  if (!products.length) {
    console.log("→ No lender products found; aborting seeder");
    return;
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const reco of recos) {
    // generate up to perReco items per reco, pick different products
    for (let i = 0; i < cfg.perReco; i++) {
      const product = products[randomInt(0, products.length - 1)];
      const required_cash_day_one = Number(
        (Math.random() * 500000 + 50000).toFixed(2)
      );
      const est_monthly_payment = Number(
        (Math.random() * 50000 + 5000).toFixed(2)
      );
      const initial_rate_pct = Number((Math.random() * 5 + 1).toFixed(3)); // e.g., 1.000 - 6.000

      payloads.push({
        id: uuidv4(),
        reco_id: reco.id,
        lender_product_id: product.id,
        required_cash_day_one,
        est_monthly_payment,
        initial_rate_pct,
        payload_json: {
          note: "auto-seeded",
          sample_product_name: product.name ?? null,
        },
        created_at: now,
        updated_at: now,
      });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} financing reco item payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return;
  }

  // bulk insert with chunking and single-row fallback
  const CHUNK = 500;
  let inserted = 0;
  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      await bulkCreateFinancingRecoItems(chunk);
      inserted += chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateFinancingRecoItems failed for chunk, falling back to single creates",
        err
      );
      for (const p of chunk) {
        try {
          await createFinancingRecoItem(p);
          inserted++;
        } catch (innerErr) {
          console.error(
            "✗ createFinancingRecoItem failed for payload",
            p,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted}`);
};
