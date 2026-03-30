// src/seeders/seedKycWebhookEvents.ts
import { v4 as uuidv4 } from "uuid";
import { findAllKycVerifications } from "@/repositories/KycVerificationRepository";
import {
  createKycWebhookEvent,
  bulkCreateKycWebhookEvents,
  findAllKycWebhookEvents,
} from "@/repositories/KycWebhookEventRepository";

type SeedOpts = {
  maxVerifications?: number; // 0 = all
  dryRun?: boolean;
  perVerification?: number; // events per verification
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxVerifications: 0,
  dryRun: false,
  perVerification: 2,
  defaults: {},
};

const EVENT_TYPES = [
  "verification.completed",
  "verification.failed",
  "verification.pending",
  "document.uploaded",
  "face.match",
] as const;

const PROVIDERS = ["idenfy", "onfido"] as const;
const randChoice = <T>(arr: ReadonlyArray<T>) =>
  arr[Math.floor(Math.random() * arr.length)];

export const seedKycWebhookEvents = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding KycWebhookEvents maxVerifications=${cfg.maxVerifications} perVerification=${cfg.perVerification} dryRun=${cfg.dryRun}`
  );

  const resp = await findAllKycVerifications({
    where: { deleted_at: null },
    ...(cfg.maxVerifications > 0 ? { limit: cfg.maxVerifications } : {}),
  });
  const verifications = Array.isArray(resp) ? resp : resp?.rows ?? [];

  if (!verifications.length) {
    console.log(
      "→ No KYC verifications found; aborting KycWebhookEvents seeder"
    );
    return { inserted: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const v of verifications) {
    for (let i = 0; i < cfg.perVerification; i++) {
      const event_type = randChoice(EVENT_TYPES);
      const provider = randChoice(PROVIDERS);

      try {
        const existing = await findAllKycWebhookEvents({
          where: { kyc_id: v.id, provider, event_type },
          limit: 1,
        });
        const existsArray = Array.isArray(existing)
          ? existing
          : existing?.rows ?? [];
        if (existsArray.length) continue;
      } catch (e) {
        // ignore lookup failure
      }

      const rec = {
        id: uuidv4(),
        kyc_id: v.id,
        provider,
        event_type,
        payload_json: {
          sample: true,
          verification_id: v.id,
          note: `Auto-generated ${event_type}`,
        },
        received_at: new Date(
          now.getTime() - Math.floor(Math.random() * 1000 * 60 * 60 * 24)
        ),
        processed_at:
          Math.random() < 0.6
            ? new Date(
                now.getTime() - Math.floor(Math.random() * 1000 * 60 * 60)
              )
            : null,
        created_at: now,
      };

      payloads.push({ ...rec, ...(cfg.defaults || {}) });
    }
  }

  console.log(
    `→ Prepared ${payloads.length} KycWebhookEvent payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return { inserted: 0, errors: 0 };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, errors: 0 };
  }

  const CHUNK = 500;
  let inserted = 0;
  let errors = 0;

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateKycWebhookEvents(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateKycWebhookEvents failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          await createKycWebhookEvent(p);
          inserted++;
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createKycWebhookEvent failed for kyc_id",
            p.kyc_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted} errors=${errors}`);
  return { inserted, errors };
};
