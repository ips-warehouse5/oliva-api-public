// seeders/downPaymentRulesSeeder.ts
import { db } from "../models";
import {
  createDownPaymentRule,
  findOneDownPaymentRule,
  updateDownPaymentRule,
} from "../repositories/DownPaymentRepository";
import { findOneCountry } from "../repositories/CountriesRepository";
import { findAllFinancingTypes } from "../repositories/FinancingTypesRepository";

type RuleDef = {
  residence_status_code: "national" | "resident" | "non_resident";
  base_percentage: number;
  price_threshold: number | null;
  additional_percentage_over_threshold: number | null;
  property_count_threshold: number | null;
  additional_percentage_for_multiple: number | null;
};

// Map the *hyphenated* Financing Type slugs you seed in seedFinancing()
const buildRulesForTypeSlug = (slug?: string | null): RuleDef[] => {
  // Option 1 — Residential mortgage (fixed/variable)
  if (slug === "fixed-residential" || slug === "variable-residential") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 15.0,
        price_threshold: 5_000_000,
        additional_percentage_over_threshold: 10.0,
        property_count_threshold: 2,
        additional_percentage_for_multiple: 5.0,
      },
      {
        residence_status_code: "resident",
        base_percentage: 20.0,
        price_threshold: 5_000_000,
        additional_percentage_over_threshold: 10.0,
        property_count_threshold: 2,
        additional_percentage_for_multiple: 5.0,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 25.0,
        price_threshold: 5_000_000,
        additional_percentage_over_threshold: 10.0,
        property_count_threshold: 2,
        additional_percentage_for_multiple: 5.0,
      },
    ];
  }

  // Option 2 — Commercial mortgage
  if (slug === "commercial-mortgage") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 30.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "resident",
        base_percentage: 40.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 40.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
    ];
  }

  // Option 3 — Lease-rental based lending (a.k.a buy-to-let)
  if (slug === "lease-rental-based-lending") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 30.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "resident",
        base_percentage: 30.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 30.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
    ];
  }

  // Option 7 — Off-plan financing (use mid/defaults)
  if (slug === "off-plan-financing") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 15.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "resident",
        base_percentage: 15.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 20.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
    ];
  }

  // Option 8 — Seller financing
  if (slug === "seller-financing") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 20.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "resident",
        base_percentage: 20.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 25.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
    ];
  }

  // Option 4 — Lombard loan (pledge-based)
  if (slug === "lombard-loan") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 100.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "resident",
        base_percentage: 100.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 100.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
    ];
  }

  // Bridge / Mezzanine — not in your earlier table; choose a sensible default (30%)
  if (slug === "bridge-mezzanine") {
    return [
      {
        residence_status_code: "national",
        base_percentage: 30.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "resident",
        base_percentage: 30.0,
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
      {
        residence_status_code: "non_resident",
        base_percentage: 35.0, // slightly higher to reflect risk
        price_threshold: null,
        additional_percentage_over_threshold: null,
        property_count_threshold: null,
        additional_percentage_for_multiple: null,
      },
    ];
  }

  // Default → treat like residential baseline
  return [
    {
      residence_status_code: "national",
      base_percentage: 15.0,
      price_threshold: 5_000_000,
      additional_percentage_over_threshold: 10.0,
      property_count_threshold: 2,
      additional_percentage_for_multiple: 5.0,
    },
    {
      residence_status_code: "resident",
      base_percentage: 20.0,
      price_threshold: 5_000_000,
      additional_percentage_over_threshold: 10.0,
      property_count_threshold: 2,
      additional_percentage_for_multiple: 5.0,
    },
    {
      residence_status_code: "non_resident",
      base_percentage: 25.0,
      price_threshold: 5_000_000,
      additional_percentage_over_threshold: 10.0,
      property_count_threshold: 2,
      additional_percentage_for_multiple: 5.0,
    },
  ];
};

export const seedDownPaymentRules = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m💰 Seeding down payment rules...\x1b[0m");

    // 1) UAE country by iso_code = 'AE' → use its UUID id
    const uaeCountry = await findOneCountry({
      where: { iso_code: "AE" },
      transaction: t,
    });

    if (!uaeCountry?.id) {
      console.log(
        "\x1b[31m✗ AE country not found. Please seed countries first.\x1b[0m"
      );
      await t.rollback();
      return;
    }

    // 2) Load all active products with their financing type + slug
    const types = await findAllFinancingTypes({
      where: { is_active: true, deleted_at: null },
      attributes: ["id", "slug"],
      transaction: t,
    });

    if (!types.length) {
      console.log(
        "\x1b[33m⚠ No active financing types found. Skipping.\x1b[0m"
      );
      await t.commit();
      return;
    }

    console.log(
      `\x1b[36m→ Found ${types.length} active financing types\x1b[0m`
    );

    let totalCreated = 0;
    let totalUpdated = 0;

    // Create rules for EACH PRODUCT (product-level rules have priority over type-level)
    for (const type of types) {
      const typeId: string | null = type.id ?? null;
      const slug: string | null = type.slug ?? null;

      const rules = buildRulesForTypeSlug(slug);

      // Create product-specific rules
      for (const rule of rules) {
        const existing = await findOneDownPaymentRule({
          where: {
            financing_type_id: typeId,
            country_id: uaeCountry.id,
            city_id: null,
            residence_status_code: rule.residence_status_code,
            deleted_at: null,
          },
          transaction: t,
        });

        if (existing) {
          await updateDownPaymentRule(
            {
              base_percentage: rule.base_percentage,
              price_threshold: rule.price_threshold,
              additional_percentage_over_threshold:
                rule.additional_percentage_over_threshold,
              property_count_threshold: rule.property_count_threshold,
              additional_percentage_for_multiple:
                rule.additional_percentage_for_multiple,
              is_active: true,
            },
            { where: { id: existing.id }, transaction: t }
          );
          totalUpdated++;
        } else {
          await createDownPaymentRule(
            {
              financing_type_id: typeId,
              country_id: uaeCountry.id,
              city_id: null,
              residence_status_code: rule.residence_status_code,
              base_percentage: rule.base_percentage,
              price_threshold: rule.price_threshold,
              additional_percentage_over_threshold:
                rule.additional_percentage_over_threshold,
              property_count_threshold: rule.property_count_threshold,
              additional_percentage_for_multiple:
                rule.additional_percentage_for_multiple,
              is_active: true,
            },
            { transaction: t }
          );
          totalCreated++;
        }
      }
    }

    await t.commit();
    console.log(`\x1b[32m✓ Created ${totalCreated} down payment rules\x1b[0m`);
    console.log(`\x1b[33m→ Updated ${totalUpdated} down payment rules\x1b[0m`);
    console.log("\x1b[36m✓ Down payment rules seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding down payment rules:\x1b[0m", error);
    throw error;
  }
};
