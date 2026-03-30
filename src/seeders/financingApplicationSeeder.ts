// src/seeders/seedFinancingApplications.ts
import { v4 as uuidv4 } from "uuid";
import { findAllUser } from "@/repositories/UserRepository";
import { findAllLenderProducts } from "@/repositories/LenderProductsRepository";
import {
  bulkCreateFinancingApplications,
  createFinancingApplication,
  findOneFinancingApplication,
} from "@/repositories/FinancingApplicationsRepository";

type SeedOpts = {
  perUser?: number; // number of applications per user (default 2)
  maxUsers?: number; // sample N users (default 10; 0 = all)
  maxProducts?: number; // sample N lender products (default 10; 0 = all)
  dryRun?: boolean;
  defaults?: Partial<any>; // overrides applied to every generated row
};

const DEFAULTS: Required<SeedOpts> = {
  perUser: 2,
  maxUsers: 10,
  maxProducts: 10,
  dryRun: false,
  defaults: {},
};

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const SAMPLE_BUYER_TYPES = ["individual", "company"];
const SAMPLE_FINANCING_TYPES = [
  "home_loan",
  "bridge_loan",
  "construction_loan",
];
const SAMPLE_STATUS = ["draft", "submitted", "approved", "rejected"];

export const seedFinancingApplications = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding FinancingApplications: perUser=${cfg.perUser} maxUsers=${cfg.maxUsers} maxProducts=${cfg.maxProducts} dryRun=${cfg.dryRun}`
  );

  // Fetch sample users and lender products
  const usersResp = await findAllUser({
    where: { deleted_at: null },
    ...(cfg.maxUsers > 0 ? { limit: cfg.maxUsers } : {}),
  });
  const productsResp = await findAllLenderProducts({
    where: { deleted_at: null },
    ...(cfg.maxProducts > 0 ? { limit: cfg.maxProducts } : {}),
  });

  const users = Array.isArray(usersResp) ? usersResp : usersResp?.rows ?? [];
  const products = Array.isArray(productsResp)
    ? productsResp
    : productsResp?.rows ?? [];

  if (!users.length) {
    console.log("→ No users found; aborting financing application seeder");
    return;
  }
  if (!products.length) {
    console.log(
      "→ No lender products found; aborting financing application seeder"
    );
    return;
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const user of users) {
    for (let i = 0; i < cfg.perUser; i++) {
      const product = products[randomInt(0, products.length - 1)];
      const status = SAMPLE_STATUS[randomInt(0, SAMPLE_STATUS.length - 1)];
      const buyer_type =
        SAMPLE_BUYER_TYPES[randomInt(0, SAMPLE_BUYER_TYPES.length - 1)];
      const financing_type =
        SAMPLE_FINANCING_TYPES[randomInt(0, SAMPLE_FINANCING_TYPES.length - 1)];

      const base = {
        id: uuidv4(),
        user_id: user.id,
        lender_product_id: product.id,
        buyer_type,
        financing_type,
        language_code: product.language_code ?? "en",
        status,
        consent_credit_pull: Math.random() < 0.5,
        consent_at:
          Math.random() < 0.5
            ? new Date(Date.now() - randomInt(0, 60 * 24 * 60 * 60 * 1000))
            : null,
        submitted_at:
          status !== "draft"
            ? new Date(Date.now() - randomInt(0, 30 * 24 * 60 * 60 * 1000))
            : null,
        decision_at:
          status === "approved" || status === "rejected"
            ? new Date(Date.now() - randomInt(0, 10 * 24 * 60 * 60 * 1000))
            : null,
        notes: null,
        requires_kyc: true,
        requires_kyb: true,
        kyc_verified_at: null,
        kyb_verified_at: null,
        created_at: now,
        updated_at: now,
      };

      const payload = { ...base, ...(cfg.defaults || {}) };

      payloads.push(payload);
    }
  }

  console.log(
    `→ Prepared ${payloads.length} financing application payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return;
  }

  // Idempotency guard: skip payloads where an application with same user+product+type already exists
  const toInsert: any[] = [];
  for (const p of payloads) {
    try {
      const existing = await findOneFinancingApplication({
        where: {
          user_id: p.user_id,
          lender_product_id: p.lender_product_id,
          financing_type: p.financing_type,
          status: p.status === "draft" ? undefined : p.status,
        },
      });
      if (existing) {
        console.log(
          `  - Skipping existing application for user=${p.user_id} product=${p.lender_product_id} type=${p.financing_type}`
        );
        continue;
      }
    } catch (e) {
      // On any lookup error, still include it to avoid silent loss
    }
    toInsert.push(p);
  }

  if (!toInsert.length) {
    console.log(
      "→ Nothing to insert (all payloads skipped due to existing rows)."
    );
    return;
  }

  // Bulk insert with safe chunking and single-row fallback
  const CHUNK = 500;
  let inserted = 0;
  for (let i = 0; i < toInsert.length; i += CHUNK) {
    const chunk = toInsert.slice(i, i + CHUNK);
    try {
      await bulkCreateFinancingApplications(chunk);
      inserted += chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateFinancingApplications failed for chunk, falling back to single creates",
        err
      );
      for (const r of chunk) {
        try {
          await createFinancingApplication(r);
          inserted++;
        } catch (innerErr) {
          console.error(
            "✗ createFinancingApplication failed for payload",
            r,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted}`);
};
