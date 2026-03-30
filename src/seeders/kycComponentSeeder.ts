import { v4 as uuidv4 } from "uuid";
import { findAllKycVerifications } from "@/repositories/KycVerificationRepository";
import {
  findOneKycComponent,
  createKycComponent,
  bulkCreateKycComponents,
} from "@/repositories/KycComponentRepository";

type SeedOpts = {
  maxVerifications?: number; // 0 = all
  dryRun?: boolean;
  perVerification?: number; // components per verification
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxVerifications: 0,
  dryRun: false,
  perVerification: 3,
  defaults: {},
};

const COMPONENT_KINDS = [
  "document_auth",
  "face_match",
  "liveness",
  "sanctions",
  "proof_of_address",
  "aml_check",
] as const;

const STATUS_OPTIONS = ["passed", "failed", "inconclusive"] as const;

const randChoice = <T>(arr: ReadonlyArray<T>): T =>
  arr[Math.floor(Math.random() * arr.length)];
const randScore = () => Number((Math.random() * 100).toFixed(2));

export const seedKycComponents = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding KycComponents maxVerifications=${cfg.maxVerifications} perVerification=${cfg.perVerification} dryRun=${cfg.dryRun}`
  );

  const resp = await findAllKycVerifications({
    where: { deleted_at: null },
    ...(cfg.maxVerifications > 0 ? { limit: cfg.maxVerifications } : {}),
  });
  const verifications = Array.isArray(resp) ? resp : resp?.rows ?? [];

  if (!verifications.length) {
    console.log("→ No KYC verifications found; aborting KycComponents seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const v of verifications) {
    const kinds = [...COMPONENT_KINDS];
    for (let i = 0; i < Math.min(cfg.perVerification, kinds.length); i++) {
      const kind = kinds.splice(Math.floor(Math.random() * kinds.length), 1)[0];
      try {
        const existing = await findOneKycComponent({
          where: { kyc_id: v.id, kind },
        });
        if (existing) continue;
      } catch (e) {
        // proceed to create if lookup fails
      }

      const rec = {
        id: uuidv4(),
        kyc_id: v.id,
        kind,
        status: randChoice(STATUS_OPTIONS),
        score: Math.random() < 0.8 ? randScore() : null,
        details_json: { note: `Auto-generated component ${kind}` },
        component_order: null,
        failed_reason_code: null,
        created_at: now,
        updated_at: now,
      };

      payloads.push({ ...rec, ...(cfg.defaults || {}) });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} KycComponent payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;
  let skipped = 0;

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateKycComponents(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateKycComponents failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const existing = await findOneKycComponent({
            where: { kyc_id: p.kyc_id, kind: p.kind },
          });
          if (existing) {
            skipped++;
            continue;
          }
        } catch (e) {
          // ignore lookup error
        }
        try {
          await createKycComponent(p);
          inserted++;
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createKycComponent failed for kyc_id",
            p.kyc_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(
    `→ Done. inserted=${inserted} skipped=${skipped} errors=${errors}`
  );
  return { inserted, skipped, errors };
};
