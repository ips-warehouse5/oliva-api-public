// seeders/location-fee-rules-seeder.ts

import { Op } from "sequelize";
import { db } from "../models";
import { findOneCity } from "../repositories/CitiesRepository";
import { findOneFinancingType } from "../repositories/FinancingTypesRepository";

const { LocationFeeRule, ProductFeeKind, FinancingTypes, City } = db;

export const seedLocationFeeRules = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log(
      "\x1b[36mSeeding location fee rules by financing type...\x1b[0m"
    );

    // Get city IDs for Dubai and Abu Dhabi
    const dubaiCity = await findOneCity({
      where: { name: { [Op.iLike]: "Dubai" } },
      transaction: t,
    });

    const abuDhabiCity = await findOneCity({
      where: { name: { [Op.iLike]: "Abu Dhabi" } },
      transaction: t,
    });

    if (!dubaiCity || !abuDhabiCity) {
      console.log(
        "\x1b[33m⚠ Dubai or Abu Dhabi city not found. Seed cities first.\x1b[0m"
      );
      await t.rollback();
      return;
    }

    console.log(
      `\x1b[33m→ Dubai City ID: ${dubaiCity.id}, Abu Dhabi City ID: ${abuDhabiCity.id}\x1b[0m`
    );

    const residentialFinancingType = await findOneFinancingType({
      where: { slug: "fixed-residential" },
      transaction: t,
    });
    const commercialFinancingType = await findOneFinancingType({
      where: { slug: "commercial-mortgage" },
      transaction: t,
    });
    const leaseRentalFinancingType = await findOneFinancingType({
      where: { slug: "lease-rental-based-lending" },
      transaction: t,
    });
    const offPlanFinancingType = await findOneFinancingType({
      where: { slug: "off-plan-financing" },
      transaction: t,
    });
    const sellerFinancingType = await findOneFinancingType({
      where: { slug: "seller-financing" },
      transaction: t,
    });
    const lombardLoanType = await findOneFinancingType({
      where: { slug: "lombard-loan" },
      transaction: t,
    });
    // const islamicFinancingType = await findOneFinancingType({
    //   where: { slug: "islamic" },
    //   transaction: t,
    // });

    if (
      !residentialFinancingType ||
      !commercialFinancingType ||
      !leaseRentalFinancingType ||
      !offPlanFinancingType ||
      !sellerFinancingType ||
      !lombardLoanType
    ) {
      console.log(
        "\x1b[33m⚠ Some financing types not found. Seed financing types first.\x1b[0m"
      );
      await t.rollback();
      return;
    }

    console.log(
      `\x1b[33m→ Residential Financing Type ID: ${residentialFinancingType.id}, Commercial Financing Type ID: ${commercialFinancingType.id}, Lease Rental Financing Type ID: ${leaseRentalFinancingType.id}, Off Plan Financing Type ID: ${offPlanFinancingType.id}, Seller Financing Type ID: ${sellerFinancingType.id}, Lombard Loan Type ID: ${lombardLoanType.id}\x1b[0m`
    );

    // Define financing type IDs
    const FINANCING_TYPES = {
      RESIDENTIAL: residentialFinancingType?.id,
      COMMERCIAL: commercialFinancingType?.id,
      LEASE_RENTAL: leaseRentalFinancingType?.id,
      OFF_PLAN: offPlanFinancingType?.id,
      SELLER_FINANCING: sellerFinancingType?.id,
      LOMBARD: lombardLoanType?.id,
    };

    // Fee rules organized by financing type and city
    const feeRulesByType = [
      // ==================== RESIDENTIAL MORTGAGE ====================
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: abuDhabiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.02,
        fixed_amount: 1000,
        formula_expr: "(purchase_price * 0.02) + 1000",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: dubaiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.04,
        fixed_amount: 580,
        formula_expr: "(purchase_price * 0.04) + 580",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: abuDhabiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625, // 2500 + 5% VAT
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: dubaiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_registration_fee",
        calc_method: "percent",
        percentage_rate: 0.001, // 0.1% of property price
        fixed_amount: null,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_registration_fee",
        calc_method: "formula",
        percentage_rate: 0.0025,
        fixed_amount: 290,
        formula_expr: "(loan_amount * 0.0025) + 290",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: abuDhabiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.RESIDENTIAL,
        city_id: dubaiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },

      // ==================== COMMERCIAL MORTGAGE ====================
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: abuDhabiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.02,
        fixed_amount: 1000,
        formula_expr: "(purchase_price * 0.02) + 1000",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: dubaiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.04,
        fixed_amount: 580,
        formula_expr: "(purchase_price * 0.04) + 580",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: abuDhabiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: dubaiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_registration_fee",
        calc_method: "percent",
        percentage_rate: 0.001,
        fixed_amount: null,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_registration_fee",
        calc_method: "formula",
        percentage_rate: 0.0025,
        fixed_amount: 290,
        formula_expr: "(loan_amount * 0.0025) + 290",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: abuDhabiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.COMMERCIAL,
        city_id: dubaiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },

      // ==================== LEASE RENTAL BASED LENDING ====================
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: abuDhabiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.02,
        fixed_amount: 1000,
        formula_expr: "(purchase_price * 0.02) + 1000",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: dubaiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.04,
        fixed_amount: 580,
        formula_expr: "(purchase_price * 0.04) + 580",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: abuDhabiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: dubaiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_registration_fee",
        calc_method: "percent",
        percentage_rate: 0.001,
        fixed_amount: null,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: dubaiCity.id,
        fee_code: "mortgage_registration_fee",
        calc_method: "formula",
        percentage_rate: 0.0025,
        fixed_amount: 290,
        formula_expr: "(loan_amount * 0.0025) + 290",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: abuDhabiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LEASE_RENTAL,
        city_id: dubaiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },

      // ==================== OFF-PLAN FINANCING ====================
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: abuDhabiCity.id,
        fee_code: "off_plan_registration_fee",
        calc_method: "formula",
        percentage_rate: 0.02,
        fixed_amount: 1000,
        formula_expr: "(purchase_price * 0.02) + 1000",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: dubaiCity.id,
        fee_code: "oqood_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 3000,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: abuDhabiCity.id,
        fee_code: "land_dept_spa_fee",
        calc_method: "percent",
        percentage_rate: 0.02,
        fixed_amount: null,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: dubaiCity.id,
        fee_code: "land_dept_spa_fee",
        calc_method: "formula",
        percentage_rate: 0.04,
        fixed_amount: 580,
        formula_expr: "(purchase_price * 0.04) + 580",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: abuDhabiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: dubaiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: dubaiCity.id,
        fee_code: "mortgage_pre_approval_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 1500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: abuDhabiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: dubaiCity.id,
        fee_code: "mortgage_processing_fee",
        calc_method: "formula",
        percentage_rate: 0.01,
        fixed_amount: null,
        formula_expr: "(loan_amount * 0.01) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: abuDhabiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.OFF_PLAN,
        city_id: dubaiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },

      // ==================== SELLER FINANCING ====================
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: abuDhabiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.02,
        fixed_amount: 1000,
        formula_expr: "(purchase_price * 0.02) + 1000",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: dubaiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.04,
        fixed_amount: 580,
        formula_expr: "(purchase_price * 0.04) + 580",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: abuDhabiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: dubaiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2500,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: abuDhabiCity.id,
        fee_code: "seller_note_draft_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 5000,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: dubaiCity.id,
        fee_code: "seller_note_draft_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 5000,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: abuDhabiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.SELLER_FINANCING,
        city_id: dubaiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },

      // ==================== LOMBARD LOAN ====================
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: abuDhabiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.02,
        fixed_amount: 1000,
        formula_expr: "(purchase_price * 0.02) + 1000",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: dubaiCity.id,
        fee_code: "land_dept_fee",
        calc_method: "formula",
        percentage_rate: 0.04,
        fixed_amount: 580,
        formula_expr: "(purchase_price * 0.04) + 580",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: abuDhabiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: dubaiCity.id,
        fee_code: "property_valuation_fee",
        calc_method: "flat",
        percentage_rate: null,
        fixed_amount: 2625,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: abuDhabiCity.id,
        fee_code: "pledge_setup_fee",
        calc_method: "percent",
        percentage_rate: 0.005,
        fixed_amount: null,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: dubaiCity.id,
        fee_code: "pledge_setup_fee",
        calc_method: "percent",
        percentage_rate: 0.005,
        fixed_amount: null,
        formula_expr: null,
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: abuDhabiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
      {
        financing_type_id: FINANCING_TYPES.LOMBARD,
        city_id: dubaiCity.id,
        fee_code: "oliva_fee",
        calc_method: "formula",
        percentage_rate: 0.015,
        fixed_amount: null,
        formula_expr: "(purchase_price * 0.015) * 1.05",
        currency: "AED",
      },
    ];

    console.log(
      `\x1b[33m→ Processing ${feeRulesByType.length} financing-type-based fee rules...\x1b[0m`
    );

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const rule of feeRulesByType) {
      try {
        const feeCode = rule.fee_code?.trim();
        const calcMethod = rule.calc_method?.trim();

        if (!feeCode || !calcMethod) {
          console.log(
            `\x1b[31m✗ Skipping invalid rule data: ${JSON.stringify(
              rule
            )}\x1b[0m`
          );
          skippedCount++;
          continue;
        }

        // Verify fee kind exists
        const feeKind = await ProductFeeKind.findOne({
          where: { code: feeCode },
          transaction: t,
        });

        if (!feeKind) {
          console.log(
            `\x1b[33m⚠ Fee kind not found: ${feeCode}. Skipping...\x1b[0m`
          );
          skippedCount++;
          continue;
        }

        // Check if rule already exists
        const existing = await LocationFeeRule.findOne({
          where: {
            financing_type_id: rule.financing_type_id,
            fee_code: feeCode,
            city_id: rule.city_id,
          },
          transaction: t,
        });

        if (existing) {
          // Update existing rule
          await existing.update(
            {
              calc_method: calcMethod,
              percentage_rate: rule.percentage_rate,
              fixed_amount: rule.fixed_amount,
              formula_expr: rule.formula_expr,
              currency: rule.currency || "AED",
              is_active: true,
            },
            { transaction: t }
          );
          updatedCount++;
        } else {
          // Create new rule
          await LocationFeeRule.create(
            {
              financing_type_id: rule.financing_type_id,
              lender_product_id: null, // Type-based, not product-specific
              fee_code: feeCode,
              city_id: rule.city_id,
              calc_method: calcMethod,
              percentage_rate: rule.percentage_rate,
              fixed_amount: rule.fixed_amount,
              formula_expr: rule.formula_expr,
              currency: rule.currency || "AED",
              is_active: true,
            },
            { transaction: t }
          );
          createdCount++;
        }
      } catch (error) {
        console.error(
          `\x1b[31m✗ Error processing rule: ${JSON.stringify(rule)}\x1b[0m`
        );
        console.error(error);
        errorCount++;
      }
    }

    console.log(`\x1b[32m✓ Created ${createdCount} location fee rules\x1b[0m`);
    console.log(`\x1b[34m✓ Updated ${updatedCount} location fee rules\x1b[0m`);
    console.log(`\x1b[35m✓ Skipped ${skippedCount} location fee rules\x1b[0m`);
    if (errorCount > 0) {
      console.log(`\x1b[31m✗ Errors: ${errorCount} location fee rules\x1b[0m`);
    }

    await t.commit();
    console.log("\x1b[32m✓ Location fee rules seeding completed\x1b[0m");
  } catch (error) {
    console.error(`\x1b[31m✗ Error seeding location fee rules\x1b[0m`);
    console.error(error);
    await t.rollback();
    throw error;
  }
};
