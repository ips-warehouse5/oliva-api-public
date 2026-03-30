// seeders/residenceStatusesSeeder.ts
import { db } from "../models";
import {
  createResidenceStatus,
  findOneResidenceStatus,
  updateResidenceStatus,
} from "../repositories/ResidentialStatusesRepository";

export const seedResidenceStatuses = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m👤 Seeding residence statuses...\x1b[0m");

    const statuses = [
      {
        code: "national",
        display_name: "National",
        sort_order: 1,
      },
      {
        code: "resident",
        display_name: "Resident",
        sort_order: 2,
      },
      {
        code: "non_resident",
        display_name: "Non-Resident",
        sort_order: 3,
      },
    ];

    for (const status of statuses) {
      const existing = await findOneResidenceStatus({
        where: { code: status.code },
        transaction: t,
      });

      if (existing) {
        await updateResidenceStatus(
          {
            display_name: status.display_name,
            sort_order: status.sort_order,
          },
          {
            where: { code: status.code },
            transaction: t,
          }
        );
        console.log(
          `\x1b[33m→ Updated residence status: ${status.display_name} (${status.code})\x1b[0m`
        );
      } else {
        await createResidenceStatus(
          {
            ...status,
          },
          { transaction: t }
        );
        console.log(
          `\x1b[32m✓ Created residence status: ${status.display_name} (${status.code})\x1b[0m`
        );
      }
    }

    await t.commit();
    console.log("\x1b[36m✓ Residence statuses seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding residence statuses:\x1b[0m", error);
    throw error;
  }
};
