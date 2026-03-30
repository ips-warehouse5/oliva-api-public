import { db } from "../models";
import {
  createEmploymentStatus,
  findOneEmploymentStatus,
  updateEmploymentStatus,
} from "../repositories/EmploymentStatusRepository";

export const seedEmploymentStatuses = async () => {
  const t = await (db.sequelize as any).transaction(); // ensure atomicity
  try {
    console.log("\x1b[36m💼 Seeding employment statuses...\x1b[0m");

    const employmentStatuses = [
      {
        code: "EMPLOYED",
        label: "Employed",
        is_active: true,
        sort_order: 1,
      },
      {
        code: "SELF_EMPLOYED",
        label: "Self Employed",
        is_active: true,
        sort_order: 2,
      },
      {
        code: "COMPANY",
        label: "company",
        is_active: true,
        sort_order: 3,
      },
    ];

    for (const status of employmentStatuses) {
      const existing = await findOneEmploymentStatus({
        where: { code: status.code, deleted_at: null },
        transaction: t,
      });

      if (existing) {
        // Update existing employment status
        await updateEmploymentStatus(
          {
            label: status.label,
            is_active: status.is_active,
            sort_order: status.sort_order,
            updated_at: new Date(),
          },
          {
            where: { code: status.code },
            transaction: t,
          }
        );

        console.log(
          `\x1b[33m→ Updated employment status: ${status.label} (${status.code})\x1b[0m`
        );
      } else {
        // Create new employment status
        await createEmploymentStatus(
          {
            code: status.code,
            label: status.label,
            is_active: status.is_active,
            sort_order: status.sort_order,
          },
          { transaction: t }
        );

        console.log(
          `\x1b[32m✓ Created employment status: ${status.label} (${status.code})\x1b[0m`
        );
      }
    }

    await t.commit();
    console.log("\x1b[36m✓ Employment statuses seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding employment statuses:\x1b[0m", error);
    throw error;
  }
};