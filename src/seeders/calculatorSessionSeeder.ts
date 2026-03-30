import {
  bulkCreateCalculatorSessions,
  updateCalculatorSession,
  createCalculatorSession,
  findOneCalculatorSession,
} from "@/repositories/CalculatorSessionRepository";
import { findAllUser } from "@/repositories/UserRepository";
import { v4 as uuidv4 } from "uuid";

/**
 * Seeder behavior
 * - Iterates all users (deleted_at IS NULL) and creates up to N sample sessions per user.
 * - Idempotency: checks for an existing session by user_id + listing_id + saved_at (if provided) before creating.
 * - Uses uuidv4() for new ids.
 * - Adjustable: change SESSIONS_PER_USER and sampleTemplates to control output.
 */

const SESSIONS_PER_USER = 2;

const sampleTemplates = [
  // Template A: simple input -> output example
  {
    listing_id: null, // null means user-level session; set to UUID string to attach to a listing
    input_json: { price: 5000000, downpayment_percent: 20, term_years: 20 },
    output_json: { monthly_payment: 21400, interest_rate: 7.25 },
    saved_at_offset_ms: 0,
  },
  // Template B: attached listing example
  {
    listing_id: null,
    input_json: { price: 2500000, downpayment_percent: 15, term_years: 15 },
    output_json: { monthly_payment: 22000, interest_rate: 6.8 },
    saved_at_offset_ms: -1000 * 60 * 60 * 24, // 1 day earlier
  },
];

export const seedCalculatorSessionsForAllUsers = async () => {
  console.log("\x1b[36m Seeding calculator sessions for users...\x1b[0m");

  const usersResp = await findAllUser({ where: { deleted_at: null } });
  const users = Array.isArray(usersResp) ? usersResp : usersResp?.rows ?? [];

  if (!Array.isArray(users) || users.length === 0) {
    console.log("\x1b[33m→ No users found to seed\x1b[0m");
    return;
  }

  let created = 0;
  let updated = 0;
  const toBulkCreate: any[] = [];

  for (const user of users) {
    if (!user || !user.id) {
      console.warn("→ Skipping invalid user:", user);
      continue;
    }

    // create up to SESSIONS_PER_USER templates for each user (reuse templates cyclically)
    for (let i = 0; i < SESSIONS_PER_USER; i++) {
      const tpl = sampleTemplates[i % sampleTemplates.length];
      const savedAt = new Date(Date.now() + (tpl.saved_at_offset_ms ?? 0));

      // Idempotency check: look for a session with same user + listing + saved_at (approx)
      const existing = await findOneCalculatorSession({
        where: {
          user_id: user.id,
          listing_id: tpl.listing_id,
          saved_at: savedAt,
        },
      });

      const payload = {
        id: existing ? existing.id : uuidv4(),
        user_id: user.id,
        listing_id: tpl.listing_id,
        input_json: tpl.input_json,
        output_json: tpl.output_json,
        saved_at: savedAt,
        created_at: existing ? undefined : new Date(),
        updated_at: new Date(),
      };

      if (!existing) {
        // collect for bulk create to improve perf; flush in batches if needed
        toBulkCreate.push(payload);
        created++;
      } else {
        // update computed fields only
        try {
          await updateCalculatorSession(
            {
              input_json: payload.input_json,
              output_json: payload.output_json,
              saved_at: payload.saved_at,
              updated_at: payload.updated_at,
            },
            { where: { id: existing.id } }
          );
          updated++;
        } catch (err) {
          console.error("✗ Failed to update session for user", user.id, err);
        }
      }
    }
  }

  // perform bulkCreate in a single call if there are items
  if (toBulkCreate.length > 0) {
    try {
      // chunk if large datasets; here we create all at once for simplicity
      await bulkCreateCalculatorSessions(toBulkCreate);
      console.log(
        `\x1b[32m✓ Bulk created ${toBulkCreate.length} sessions\x1b[0m`
      );
    } catch (err) {
      console.error("✗ bulkCreateCalculatorSessions failed:", err);
      // fallback: try per-item create to surface specific errors
      for (const p of toBulkCreate) {
        try {
          await createCalculatorSession(p);
        } catch (innerErr) {
          console.error(
            "✗ createCalculatorSession failed for payload",
            p,
            innerErr
          );
        }
      }
    }
  }

  console.log(
    `\x1b[36m→ Seeding complete. created=${created} updated=${updated}\x1b[0m`
  );
};
