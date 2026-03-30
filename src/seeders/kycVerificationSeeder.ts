import { v4 as uuidv4 } from "uuid";
import { findAllUser } from "@/repositories/UserRepository";
import {
  findOneKycVerification,
  createKycVerification,
  bulkCreateKycVerifications,
} from "@/repositories/KycVerificationRepository";

type SeedOpts = {
  maxUsers?: number; // 0 = all
  dryRun?: boolean;
  perUser?: number; // verifications per user
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxUsers: 0,
  dryRun: false,
  perUser: 1,
  defaults: {},
};

const randYear = () => new Date().getFullYear();
const randSeq = () => Math.floor(Math.random() * 3) + 1;
const randStatus = () =>
  Math.random() < 0.6
    ? "passed"
    : Math.random() < 0.85
    ? "in_progress"
    : "failed";

export const seedKycVerifications = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding KycVerifications maxUsers=${cfg.maxUsers} perUser=${cfg.perUser} dryRun=${cfg.dryRun}`
  );

  const usersResp = await findAllUser({
    where: { deleted_at: null },
    ...(cfg.maxUsers > 0 ? { limit: cfg.maxUsers } : {}),
  });
  const users = Array.isArray(usersResp) ? usersResp : usersResp?.rows ?? [];

  if (!users.length) {
    console.log("→ No users found; aborting KycVerifications seeder");
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const u of users) {
    for (let i = 0; i < cfg.perUser; i++) {
      const attempt_year = randYear();
      const attempt_seq = randSeq();

      try {
        const existing = await findOneKycVerification({
          where: { user_id: u.id, attempt_year, attempt_seq },
        });
        if (existing) continue;
      } catch (e) {
        // ignore lookup error and attempt to create
      }

      const rec = {
        id: uuidv4(),
        user_id: u.id,
        provider: "idenfy",
        provider_ref: `prov_${Math.random().toString(36).slice(2, 9)}`,
        status: randStatus(),
        started_at: now,
        completed_at:
          Math.random() < 0.6
            ? new Date(now.getTime() - 1000 * 60 * 60 * 24)
            : null,
        expires_at: null,
        attempt_year,
        attempt_seq,
        failure_reason: null,
        raw_result_json: null,
        user_agent: null,
        ip_address: null,
        created_at: now,
        updated_at: now,
      };

      payloads.push({ ...rec, ...(cfg.defaults || {}) });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} KycVerification payloads (sample 3):`,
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

  const CHUNK = 250;
  let inserted = 0;
  let errors = 0;

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateKycVerifications(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateKycVerifications failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          await createKycVerification(p);
          inserted++;
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createKycVerification failed for user",
            p.user_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted} errors=${errors}`);
  return { inserted, errors };
};
