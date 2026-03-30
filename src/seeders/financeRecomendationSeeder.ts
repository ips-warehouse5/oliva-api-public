// src/seeders/seedFinancingRecommendations.ts
import { v4 as uuidv4 } from "uuid";
import { findAllUser } from "@/repositories/UserRepository";
import { findAllCalculatorSessions } from "@/repositories/CalculatorSessionRepository";
import {
  bulkCreateFinancingRecommendations,
  createFinancingRecommendation,
  findOneFinancingRecommendation,
} from "@/repositories/FinancingRecommendationsRepository";

type SeedOpts = {
  perUser?: number; // recommendations per user
  maxUsers?: number; // sample N users (0 = all)
  maxSessions?: number; // sample N sessions (0 = all)
  dryRun?: boolean;
};

const DEFAULTS: Required<SeedOpts> = {
  perUser: 1,
  maxUsers: 20,
  maxSessions: 50,
  dryRun: false,
};

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const seedFinancingRecommendations = async (opts?: SeedOpts) => {
  const cfg = { ...DEFAULTS, ...(opts || {}) };
  console.log(
    `→ Seeding FinancingRecommendations: perUser=${cfg.perUser} maxUsers=${cfg.maxUsers} maxSessions=${cfg.maxSessions} dryRun=${cfg.dryRun}`
  );

  const usersResp = await findAllUser({
    where: { deleted_at: null },
    ...(cfg.maxUsers > 0 ? { limit: cfg.maxUsers } : {}),
  });
  const sessionsResp = await findAllCalculatorSessions({
    where: { deleted_at: null },
    ...(cfg.maxSessions > 0 ? { limit: cfg.maxSessions } : {}),
  });

  const users = Array.isArray(usersResp) ? usersResp : usersResp?.rows ?? [];
  const sessions = Array.isArray(sessionsResp)
    ? sessionsResp
    : sessionsResp?.rows ?? [];

  if (!users.length) {
    console.log("→ No users found; aborting financing recommendations seeder");
    return;
  }
  if (!sessions.length) {
    console.log(
      "→ No calculator sessions found; aborting financing recommendations seeder"
    );
    return;
  }

  const now = new Date();
  const payloads: any[] = [];

  for (const user of users) {
    for (let i = 0; i < cfg.perUser; i++) {
      // try to pick a session belonging to the user if possible, otherwise random session
      const userSessions = sessions.filter((s: any) => s.user_id === user.id);
      const session = userSessions.length
        ? userSessions[randomInt(0, userSessions.length - 1)]
        : sessions[randomInt(0, sessions.length - 1)];

      const payload = {
        id: uuidv4(),
        user_id: user.id,
        session_id: session.id,
        created_at: now,
        updated_at: now,
      };

      payloads.push(payload);
    }
  }

  console.log(
    `→ Prepared ${payloads.length} financing recommendation payloads (sample 5):`,
    payloads.slice(0, 5)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run enabled; no DB writes performed.");
    return;
  }

  // Idempotency guard: skip if a recommendation already exists for same user+session
  const toInsert: any[] = [];
  for (const p of payloads) {
    try {
      const existing = await findOneFinancingRecommendation({
        where: { user_id: p.user_id, session_id: p.session_id },
      });
      if (existing) {
        console.log(
          `  - Skipping existing recommendation for user=${p.user_id} session=${p.session_id}`
        );
        continue;
      }
    } catch (e) {
      // on error assume not present
    }
    toInsert.push(p);
  }

  if (!toInsert.length) {
    console.log("→ Nothing to insert (all payloads skipped).");
    return;
  }

  const CHUNK = 500;
  let inserted = 0;
  for (let i = 0; i < toInsert.length; i += CHUNK) {
    const chunk = toInsert.slice(i, i + CHUNK);
    try {
      await bulkCreateFinancingRecommendations(chunk);
      inserted += chunk.length;
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreateFinancingRecommendations failed for chunk, falling back to single creates",
        err
      );
      for (const p of chunk) {
        try {
          await createFinancingRecommendation(p);
          inserted++;
        } catch (innerErr) {
          console.error(
            "✗ createFinancingRecommendation failed for payload",
            p,
            innerErr
          );
        }
      }
    }
  }

  console.log(`→ Done. inserted=${inserted}`);
};
