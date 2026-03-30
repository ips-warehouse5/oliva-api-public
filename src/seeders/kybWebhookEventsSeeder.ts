import { v4 as uuidv4 } from "uuid";
import { findAllKybVerifications } from "@/repositories/KybVerificationRepository";
import {
  createKybWebhookEvent,
  bulkCreateKybWebhookEvents,
  findAllKybWebhookEvents,
} from "@/repositories/KybWebhookEventRepository";

type SeedOpts = {
  maxVerifications?: number;
  dryRun?: boolean;
  perVerification?: number;
  defaults?: Partial<any>;
};

const DEFAULTS: Required<SeedOpts> = {
  maxVerifications: 0,
  dryRun: false,
  perVerification: 2,
  defaults: {},
};

const EVENT_TYPES = [
  "business.verified",
  "ubo.screened",
  "sanctions.updated",
  "pep.updated",
  "adverse_media.found",
  "verification.completed",
] as const;

const PROVIDERS = ["comply_advantage", "refinitiv"] as const;
const randChoice = <T>(arr: ReadonlyArray<T>) =>
  arr[Math.floor(Math.random() * arr.length)];

export const seedKybWebhookEvents = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding KybWebhookEvents maxVerifications=${cfg.maxVerifications} perVerification=${cfg.perVerification} dryRun=${cfg.dryRun}`
  );

  const resp = await findAllKybVerifications({
    where: { deleted_at: null },
    ...(cfg.maxVerifications > 0 ? { limit: cfg.maxVerifications } : {}),
  });
  const verifications = Array.isArray(resp) ? resp : resp?.rows ?? [];

  if (!verifications.length) {
    console.log(
      "→ No KYB verifications found; aborting KybWebhookEvents seeder"
    );
    return { inserted: 0, errors: 0 };
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const v of verifications) {
    for (let i = 0; i < cfg.perVerification; i++) {
      const event_type = randChoice(EVENT_TYPES);
      const provider = randChoice(PROVIDERS);

      // optional idempotency: avoid duplicating identical provider+event_type+kyb_id received_at within short window
      try {
        const existing = await findAllKybWebhookEvents({
          where: {
            kyb_id: v.id,
            provider,
            event_type,
          },
          limit: 1,
        });
        const existsArray = Array.isArray(existing)
          ? existing
          : existing?.rows ?? [];
        if (existsArray.length) continue;
      } catch (e) {
        // ignore lookup failure and proceed
      }

      const rec = {
        id: uuidv4(),
        kyb_id: v.id,
        provider,
        event_type,
        payload_json: {
          sample: true,
          verification_id: v.id,
          note: `Auto-generated event ${event_type}`,
        },
        received_at: new Date(
          now.getTime() - Math.floor(Math.random() * 1000 * 60 * 60 * 24)
        ),
        processed_at:
          Math.random() < 0.7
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
    `→ Prepared ${payloads.length} KybWebhookEvent payloads (sample 3):`,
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
      const created = await bulkCreateKybWebhookEvents(chunk);
      inserted += Array.isArray(created) ? created.length : chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateKybWebhookEvents failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          await createKybWebhookEvent(p);
          inserted++;
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ createKybWebhookEvent failed for kyb_id",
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
