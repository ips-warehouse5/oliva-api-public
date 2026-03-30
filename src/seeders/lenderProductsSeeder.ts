// src/seeders/lenderProductsSeeder.ts

import { findAllLenders } from "../repositories/LendersRepository";
import { findAllFinancingTypes } from "../repositories/FinancingTypesRepository";
import {
  findAllLenderProducts,
  createLenderProduct
} from "../repositories/LenderProductsRepository";

export const seedLenderProducts = async (): Promise<void> => {
  try {
    console.log("\x1b[33m🏦 Starting Lender Products seeding...\x1b[0m");

    // Check if lender products already exist
    const existingProducts = await findAllLenderProducts({});
    if (existingProducts.length > 0) {
      console.log("\x1b[33m⚠️  Lender Products already exist. Skipping seeding.\x1b[0m");
      return;
    }

    // Get existing lenders and financing types
    const lenders = await findAllLenders({});
    const financingTypes = await findAllFinancingTypes({});

    console.log(`\x1b[34m🔍 Debug info:\x1b[0m`);
    console.log(`\x1b[34m   - Lenders found: ${lenders.length}\x1b[0m`);
    console.log(`\x1b[34m   - Financing types found: ${financingTypes.length}\x1b[0m`);

    if (lenders.length === 0) {
      console.log("\x1b[31m❌ No lenders found. Please seed lenders first.\x1b[0m");
      return;
    }

    if (financingTypes.length === 0) {
      console.log("\x1b[31m❌ No financing types found. Please seed financing types first.\x1b[0m");
      return;
    }

    // Create a mapping of financing type slugs to their IDs
    const typeSlugToId: { [key: string]: string } = {};
    financingTypes.forEach((type: any) => {
      typeSlugToId[type.slug] = type.id;
      console.log(`\x1b[34m   - Type: ${type.slug} -> Type ID: ${type.id}\x1b[0m`);
    });

    // Find specific lenders by name
    const emiratesNBD = lenders.find(lender => lender.name === "Emirates NBD Bank");
    const dubaiIslamic = lenders.find(lender => lender.name === "Dubai Islamic Bank");

    if (!emiratesNBD || !dubaiIslamic) {
      console.log("\x1b[31m❌ Required lenders not found. Please check lenders seeder.\x1b[0m");
      return;
    }

    // Define lender products data mapped to specific financing types
    const lenderProductsData = [
      // Emirates NBD Bank Products
      {
        lender_id: emiratesNBD.id,
        financing_type_id: typeSlugToId['fixed-residential'],
        financing_type_slug: 'fixed-residential',
        product_code: "ENBD-FIXED-RES-01",
        tenor_min: 12,
        tenor_max: 300, // 25 years
        rate_type: "fixed" as const,
        headline_range_min_pct: 2.99,
        headline_range_max_pct: 4.25,
        min_downpayment_pct: 20.00,
        max_ltv_pct: 80.00,
        early_settlement_rules: {
          "penalty_percentage": 1.0,
          "minimum_penalty": 5000,
          "free_settlement_after_years": 5
        },
        employment_allowed: ["EMPLOYED", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 1.0,
          "arrangement_fee": 5000,
          "valuation_fee": 2500
        },
        label_key: "enbd.fixed.residential.premium",
        notes_key: "enbd.fixed.residential.notes",
        is_active: true
      },
      {
        lender_id: emiratesNBD.id,
        financing_type_id: typeSlugToId['variable-residential'],
        financing_type_slug: 'variable-residential',
        product_code: "ENBD-VAR-RES-01",
        tenor_min: 12,
        tenor_max: 360, // 30 years
        rate_type: "variable" as const,
        headline_range_min_pct: 2.75,
        headline_range_max_pct: 5.50,
        min_downpayment_pct: 15.00,
        max_ltv_pct: 85.00,
        early_settlement_rules: {
          "penalty_percentage": 0.5,
          "minimum_penalty": 3000,
          "free_settlement_after_years": 3
        },
        employment_allowed: ["EMPLOYED", "SELF_EMPLOYED", "COMPANY"],
        fees: {
          "processing_fee_pct": 0.75,
          "arrangement_fee": 3500,
          "valuation_fee": 2000
        },
        label_key: "enbd.variable.residential.flex",
        notes_key: "enbd.variable.residential.notes",
        is_active: true
      },
      {
        lender_id: emiratesNBD.id,
        financing_type_id: typeSlugToId['commercial-mortgage'],
        financing_type_slug: 'commercial-mortgage',
        product_code: "ENBD-COMM-01",
        tenor_min: 24,
        tenor_max: 240, // 20 years
        rate_type: "fixed" as const,
        headline_range_min_pct: 3.50,
        headline_range_max_pct: 6.75,
        min_downpayment_pct: 30.00,
        max_ltv_pct: 70.00,
        early_settlement_rules: {
          "penalty_percentage": 2.0,
          "minimum_penalty": 10000,
          "free_settlement_after_years": 5
        },
        employment_allowed: ["COMPANY", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 1.5,
          "arrangement_fee": 10000,
          "valuation_fee": 5000
        },
        label_key: "enbd.commercial.standard",
        notes_key: "enbd.commercial.notes",
        is_active: true
      },
      {
        lender_id: emiratesNBD.id,
        financing_type_id: typeSlugToId['off-plan-financing'],
        financing_type_slug: 'off-plan-financing',
        product_code: "ENBD-OFFPLAN-01",
        tenor_min: 12,
        tenor_max: 300, // 25 years
        rate_type: "mixed" as const,
        headline_range_min_pct: 3.25,
        headline_range_max_pct: 5.75,
        min_downpayment_pct: 25.00,
        max_ltv_pct: 75.00,
        early_settlement_rules: {
          "penalty_percentage": 1.5,
          "minimum_penalty": 7500,
          "free_settlement_after_years": 3
        },
        employment_allowed: ["EMPLOYED", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 1.25,
          "arrangement_fee": 7500,
          "valuation_fee": 3000
        },
        label_key: "enbd.offplan.hybrid",
        notes_key: "enbd.offplan.notes",
        is_active: true
      },

      // Dubai Islamic Bank Products
      {
        lender_id: dubaiIslamic.id,
        financing_type_id: typeSlugToId['fixed-residential'],
        financing_type_slug: 'fixed-residential',
        product_code: "DIB-FIXED-RES-SHAR",
        tenor_min: 12,
        tenor_max: 360, // 30 years
        rate_type: "fixed" as const,
        headline_range_min_pct: 2.79,
        headline_range_max_pct: 4.50,
        min_downpayment_pct: 25.00,
        max_ltv_pct: 75.00,
        early_settlement_rules: {
          "penalty_percentage": 1.5,
          "minimum_penalty": 7500,
          "free_settlement_after_years": 5
        },
        employment_allowed: ["EMPLOYED", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 1.0,
          "arrangement_fee": 6000,
          "valuation_fee": 2500
        },
        label_key: "dib.fixed.residential.shariah",
        notes_key: "dib.fixed.residential.notes",
        is_active: true
      },
      {
        lender_id: dubaiIslamic.id,
        financing_type_id: typeSlugToId['variable-residential'],
        financing_type_slug: 'variable-residential',
        product_code: "DIB-VAR-RES-SHAR",
        tenor_min: 12,
        tenor_max: 300, // 25 years
        rate_type: "variable" as const,
        headline_range_min_pct: 2.65,
        headline_range_max_pct: 5.25,
        min_downpayment_pct: 20.00,
        max_ltv_pct: 80.00,
        early_settlement_rules: {
          "penalty_percentage": 1.0,
          "minimum_penalty": 5000,
          "free_settlement_after_years": 3
        },
        employment_allowed: ["EMPLOYED", "SELF_EMPLOYED", "COMPANY"],
        fees: {
          "processing_fee_pct": 0.8,
          "arrangement_fee": 4000,
          "valuation_fee": 2000
        },
        label_key: "dib.variable.residential.shariah",
        notes_key: "dib.variable.residential.notes",
        is_active: true
      },
      {
        lender_id: dubaiIslamic.id,
        financing_type_id: typeSlugToId['lease-rental-based-lending'],
        financing_type_slug: 'lease-rental-based-lending',
        product_code: "DIB-LEASE-01",
        tenor_min: 12,
        tenor_max: 180, // 15 years
        rate_type: "fixed" as const,
        headline_range_min_pct: 4.25,
        headline_range_max_pct: 7.50,
        min_downpayment_pct: 35.00,
        max_ltv_pct: 65.00,
        early_settlement_rules: {
          "penalty_percentage": 2.5,
          "minimum_penalty": 12500,
          "free_settlement_after_years": 5
        },
        employment_allowed: ["COMPANY", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 2.0,
          "arrangement_fee": 15000,
          "valuation_fee": 5000
        },
        label_key: "dib.lease.rental",
        notes_key: "dib.lease.notes",
        is_active: true
      },
      {
        lender_id: dubaiIslamic.id,
        financing_type_id: typeSlugToId['seller-financing'],
        financing_type_slug: 'seller-financing',
        product_code: "DIB-SELLER-01",
        tenor_min: 6,
        tenor_max: 120, // 10 years
        rate_type: "mixed" as const,
        headline_range_min_pct: 5.50,
        headline_range_max_pct: 9.75,
        min_downpayment_pct: 10.00,
        max_ltv_pct: 90.00,
        early_settlement_rules: {
          "penalty_percentage": 1.0,
          "minimum_penalty": 2500,
          "free_settlement_after_years": 2
        },
        employment_allowed: ["EMPLOYED", "SELF_EMPLOYED", "COMPANY"],
        fees: {
          "processing_fee_pct": 1.5,
          "arrangement_fee": 5000,
          "valuation_fee": 2500
        },
        label_key: "dib.seller.finance",
        notes_key: "dib.seller.notes",
        is_active: true
      },
      {
        lender_id: dubaiIslamic.id,
        financing_type_id: typeSlugToId['lombard-loan'],
        financing_type_slug: 'lombard-loan',
        product_code: "DIB-LOMBARD-01",
        tenor_min: 6,
        tenor_max: 60, // 5 years
        rate_type: "variable" as const,
        headline_range_min_pct: 6.25,
        headline_range_max_pct: 12.50,
        min_downpayment_pct: 40.00,
        max_ltv_pct: 60.00,
        early_settlement_rules: {
          "penalty_percentage": 0.5,
          "minimum_penalty": 1000,
          "free_settlement_after_years": 1
        },
        employment_allowed: ["COMPANY", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 2.5,
          "arrangement_fee": 20000,
          "valuation_fee": 7500
        },
        label_key: "dib.lombard.premium",
        notes_key: "dib.lombard.notes",
        is_active: true
      },
      {
        lender_id: dubaiIslamic.id,
        financing_type_id: typeSlugToId['bridge-mezzanine'],
        financing_type_slug: 'bridge-mezzanine',
        product_code: "DIB-BRIDGE-01",
        tenor_min: 3,
        tenor_max: 24, // 2 years
        rate_type: "fixed" as const,
        headline_range_min_pct: 8.75,
        headline_range_max_pct: 15.00,
        min_downpayment_pct: 50.00,
        max_ltv_pct: 50.00,
        early_settlement_rules: {
          "penalty_percentage": 0.0,
          "minimum_penalty": 0,
          "free_settlement_after_years": 0
        },
        employment_allowed: ["COMPANY", "SELF_EMPLOYED"],
        fees: {
          "processing_fee_pct": 3.0,
          "arrangement_fee": 25000,
          "valuation_fee": 10000
        },
        label_key: "dib.bridge.short_term",
        notes_key: "dib.bridge.notes",
        is_active: true
      }
    ];

    // Create lender products
    let createdCount = 0;
    for (const productData of lenderProductsData) {
      try {
        // Remove the financing_type_slug before creating (it's just for reference)
        const { financing_type_slug, ...productToCreate } = productData;

        if (!productToCreate.financing_type_id) {
          console.log(`\x1b[31m⚠️  Skipping product ${productData.product_code} - financing type '${financing_type_slug}' not found\x1b[0m`);
          continue;
        }

        await createLenderProduct(productToCreate);
        console.log(`\x1b[32m✅ Created lender product: ${productData.product_code} (${financing_type_slug})\x1b[0m`);
        createdCount++;
      } catch (error) {
        console.error(`\x1b[31m❌ Error creating product ${productData.product_code}:\x1b[0m`, error);
      }
    }

    console.log(`\x1b[32m🎉 Lender Products seeding completed! Created ${createdCount} products.\x1b[0m`);
  } catch (error) {
    console.error("\x1b[31m❌ Error seeding lender products:\x1b[0m", error);
    throw error;
  }
};