import { v4 as uuidv4 } from "uuid";
import {
  findOneAffordabilityBand,
  createAffordabilityBand,
  updateAffordabilityBand,
} from "@/repositories/AffordabilityBandsRepository";
import { findAllUser } from "@/repositories/UserRepository";

/**
 * Seeds default affordability bands for every user in the users table.
 * - No namespace or deterministic UUIDs are used (UUIDv4 for new rows).
 * - Idempotent to the extent we check existing bands by user_id + range first.
 * - Adjust `defaultTiers` to change ranges or add/remove tiers.
 */
export const seedAffordabilityBandsForAllUsers = async () => {
  try {
    console.log(
      "\x1b[36m💳 Seeding affordability bands for all users...\x1b[0m"
    );

    const users = await findAllUser({ where: { deleted_at: null } });
    if (!Array.isArray(users) || users.length === 0) {
      console.log("\x1b[33m→ No users found to seed\x1b[0m");
      return;
    }

    const defaultTiers = [
      { tag: "low", min: 300000, max: 1500000 },
      { tag: "mid", min: 1500001, max: 4000000 },
      { tag: "high", min: 4000001, max: 10000000 },
    ];

    for (const u of users) {
      const userId: string = u.id;
      for (const tier of defaultTiers) {
        // try to find exact existing band by user + range
        let existing = await findOneAffordabilityBand({
          where: {
            user_id: userId,
            min_price: tier.min,
            max_price: tier.max,
          },
        });

        const payload = {
          id: existing ? existing.id : uuidv4(),
          user_id: userId,
          min_price: tier.min,
          max_price: tier.max,
          computed_at: new Date(),
        };

        if (!existing) {
          await createAffordabilityBand(payload);
          console.log(
            `\x1b[32m✓ Created ${tier.tag} band for user ${userId}\x1b[0m`
          );
        } else {
          await updateAffordabilityBand(
            {
              min_price: payload.min_price,
              max_price: payload.max_price,
              computed_at: payload.computed_at,
            },
            { where: { id: existing.id } }
          );
          console.log(
            `\x1b[33m→ Updated ${tier.tag} band for user ${userId}\x1b[0m`
          );
        }
      }
    }

    console.log("\x1b[36m✓ Affordability bands seeded for all users\x1b[0m");
  } catch (err) {
    console.error(
      "\x1b[31m✗ Error seeding affordability bands for all users:\x1b[0m",
      err
    );
    throw err;
  }
};
