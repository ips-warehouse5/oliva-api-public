// src/seeders/seedKybComponents.ts
import { v4 as uuidv4 } from "uuid";
import { findAllKybVerifications } from "@/repositories/KybVerificationRepository";
import {
  findOneKybComponent,
  createKybComponent,
  bulkCreateKybComponents,
} from "@/repositories/KybComponentsRepository";

type SeedOpts = {
  maxVerifications?: number; // 0 = all
  dryRun?: boolean;
  perVerification?: number; // how many components to create per verification
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxVerifications: 0,
  dryRun: false,
  perVerification: 3,
  defaults: {},
};

const COMPONENT_KINDS = [
  "company_registry",
  "ubo_verification",
  "sanctions_screening",
  "pep_check",
  "adverse_media",
  "financial_health",
  "tax_compliance",
] as const;

const STATUS_OPTIONS = [
  "passed",
  "failed",
  "inconclusive",
  "requires_review",
] as const;

const randChoice = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const randScore = () => Number((Math.random() * 100).toFixed(2));

export const seedKybComponents = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding KybComponents maxVerifications=${cfg.maxVerifications} perVerification=${cfg.perVerification} dryRun=${cfg.dryRun}`
  );

  const resp = await findAllKybVerifications({
    where: { deleted_at: null },
    ...(cfg.maxVerifications > 0 ? { limit: cfg.maxVerifications } : {}),
  });
  const verifications = Array.isArray(resp) ? resp : resp?.rows ?? [];

  if (!verifications.length) {
    console.log("→ No KYB verifications found; aborting KybComponents seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const v of verifications) {
    // generate a small, deterministic-ish set of components per verification
    const kinds = [...COMPONENT_KINDS];
    // pick up to perVerification distinct kinds
    for (let i = 0; i < Math.min(cfg.perVerification, kinds.length); i++) {
      const kind = kinds.splice(Math.floor(Math.random() * kinds.length), 1)[0];
      // idempotency: skip if existing component for kyb_id + kind exists
      try {
        const existing = await findOneKybComponent({
          where: { kyb_id: v.id, kind },
        });
        if (existing) {
          continue;
        }
      } catch (e) {
        // lookup failed — proceed to create
      }

      const rec = {
        id: uuidv4(),
        kyb_id: v.id,
        kind,
        status: randChoice(Array.from(STATUS_OPTIONS)),
        score: Math.random() < 0.8 ? randScore() : null, // some components may omit score
        details_json: {
          note: `Auto-generated ${kind} component`,
          sample: true,
        },
        component_order: null,
        failed_reason_code: null,
        created_at: now,
        updated_at: now,
      };

      payloads.push({ ...rec, ...(cfg.defaults || {}) });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} KybComponent payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return { inserted: 0, skipped: payloads.length, errors: 0 };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateKybComponents(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateKybComponents failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          await createKybComponent(p);
          inserted++;
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createKybComponent failed for kyb_id",
            p.kyb_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted} errors=${errors}`);
  return { inserted, errors };
};
