// seeders/fee-structure-seeder.js

import { Op } from "sequelize";
import { db } from "../models";
import { createProductFeeKind, findOneProductFeeKind } from "../repositories/ProductFeeKindRepository";

const { ProductFeeKind } = db;

export const seedProductFeeKinds = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("Seeding product fee kinds...\x1b[0m");
    const feeKinds = [
      {
        code: "land_dept_fee",
        display_name: "Land Department / Title Fee",
      },
      {
        code: "oliva_fee",
        display_name: "Oliva Fee",
      },
      {
        code: "property_valuation_fee",
        display_name: "Property Valuation Fee",
      },
      {
        code: "mortgage_pre_approval_fee",
        display_name: "Mortgage Pre-approval Fee",
      },
      {
        code: "mortgage_processing_fee",
        display_name: "Mortgage Processing Fee",
      },
      {
        code: "mortgage_registration_fee",
        display_name: "Mortgage Registration Fee",
      },
      {
        code: "pledge_setup_fee",
        display_name: "Pledge Set-up Fee",
      },
      {
        code: "profit_pre_approval_fee",
        display_name: "Profit Pre-approval Fee",
      },
      {
        code: "profit_arrangement_fee",
        display_name: "Profit Arrangement Fee",
      },
      {
        code: "takaful_insurance_fee",
        display_name: "Takaful (Islamic Insurance)",
      },
      {
        code: "off_plan_registration_fee",
        display_name: "Off-plan Registration Fee",
      },
      {
        code: "land_dept_spa_fee",
        display_name: "Land Dept Fee on SPA",
      },
      {
        code: "seller_note_draft_fee",
        display_name: "Seller Note Draft Fee",
      },
      {
        code: "oqood_fee",
        display_name: "Oqood Registration Fee",
      },
    ];

    console.log(`\x1b[33m→ Processing ${feeKinds.length} fee kinds...\x1b[0m`);

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const feeKind of feeKinds) {
      try {
        // Clean and validate data
        const code = feeKind.code?.trim();
        const displayName = feeKind.display_name?.trim();

        if (!code || !displayName) {
          console.log(
            `\x1b[31m✗ Skipping invalid fee kind data: ${JSON.stringify(
              feeKind
            )}\x1b[0m`
          );
          skippedCount++;
          continue;
        }
        // Check if fee kind already exists
        const existing = await findOneProductFeeKind({
          where: { code },
          transaction: t,
        });

        if (existing) {
          console.log(`\x1b[33m→ Fee kind already exists: ${code}\x1b[0m`);
          updatedCount++;
        } else {
          // Create new fee kind
          await createProductFeeKind(
            { code, display_name: displayName },
            { transaction: t }
          );
          createdCount++;
        }
      } catch (error) {
        console.error(
          `\x1b[31m✗ Error processing fee kind: ${JSON.stringify(
            feeKind
          )}\x1b[0m`
        );
        console.error(error);
      }
    }

    console.log(`\x1b[32m✓ Created ${createdCount} fee kinds\x1b[0m`);
    console.log(`\x1b[34m✓ Updated ${updatedCount} fee kinds\x1b[0m`);
    console.log(`\x1b[35m✓ Skipped ${skippedCount} fee kinds\x1b[0m`);

    await t.commit();
  } catch (error) {
    console.error(`\x1b[31m✗ Error seeding fee kinds\x1b[0m`);
    console.error(error);
    await t.rollback();
  }
};
