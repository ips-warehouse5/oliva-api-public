import { db } from "../models";
import {
  createAdvisorFinancingType,
  findOneAdvisorFinancingType,
  updateAdvisorFinancingType,
} from "../repositories/AdvisorFinancingTypeRepository";
import { findOneFinancingType } from "../repositories/FinancingTypesRepository";
import { findOneAdvisor } from "../repositories/AdvisorsRepository";

export const seedAdvisorFinancingTypes = async () => {
  const t = await db.sequelize.transaction();
  try {
    console.log("\x1b[36m🔗 Seeding advisor financing types...\x1b[0m");

    // Advisor IDs from advisors seeder
    const advisorIds = {
      sarahAlMansouri: "770e8400-e29b-41d4-a716-446655440000",
      ahmedHassan: "770e8400-e29b-41d4-a716-446655440001",
      mariaRodriguez: "770e8400-e29b-41d4-a716-446655440002",
      rajKumar: "770e8400-e29b-41d4-a716-446655440003",
      elenaPetrova: "770e8400-e29b-41d4-a716-446655440004",
      davidChen: "770e8400-e29b-41d4-a716-446655440005",
      fatimaAlZarooni: "770e8400-e29b-41d4-a716-446655440006",
    };

    // Financing type slugs from financing seeder
    const financingTypeSlugs = {
      fixedResidential: "fixed-residential",
      variableResidential: "variable-residential",
      commercialMortgage: "commercial-mortgage",
      leaseRentalBased: "lease-rental-based-lending",
      offPlanFinancing: "off-plan-financing",
      sellerFinancing: "seller-financing",
      lombardLoan: "lombard-loan",
      bridgeMezzanine: "bridge-mezzanine",
    };

    // Define advisor-financing type mappings
    const mappings = [
      // Sarah Al-Mansouri - Residential mortgage expert
      {
        advisorId: advisorIds.sarahAlMansouri,
        slug: financingTypeSlugs.fixedResidential,
        isDefault: true,
      },
      {
        advisorId: advisorIds.sarahAlMansouri,
        slug: financingTypeSlugs.variableResidential,
        isDefault: false,
      },

      // Ahmed Hassan - Commercial specialist
      {
        advisorId: advisorIds.ahmedHassan,
        slug: financingTypeSlugs.commercialMortgage,
        isDefault: true,
      },
      {
        advisorId: advisorIds.ahmedHassan,
        slug: financingTypeSlugs.bridgeMezzanine,
        isDefault: false,
      },

      // Maria Rodriguez - Investment property specialist
      {
        advisorId: advisorIds.mariaRodriguez,
        slug: financingTypeSlugs.leaseRentalBased,
        isDefault: true,
      },
      {
        advisorId: advisorIds.mariaRodriguez,
        slug: financingTypeSlugs.fixedResidential,
        isDefault: false,
      },
      {
        advisorId: advisorIds.mariaRodriguez,
        slug: financingTypeSlugs.variableResidential,
        isDefault: false,
      },

      // Raj Kumar - Off-plan expert
      {
        advisorId: advisorIds.rajKumar,
        slug: financingTypeSlugs.offPlanFinancing,
        isDefault: true,
      },
      {
        advisorId: advisorIds.rajKumar,
        slug: financingTypeSlugs.sellerFinancing,
        isDefault: false,
      },

      // Elena Petrova - Wealth management
      {
        advisorId: advisorIds.elenaPetrova,
        slug: financingTypeSlugs.lombardLoan,
        isDefault: true,
      },
      {
        advisorId: advisorIds.elenaPetrova,
        slug: financingTypeSlugs.bridgeMezzanine,
        isDefault: false,
      },

      // David Chen - First-time buyers
      {
        advisorId: advisorIds.davidChen,
        slug: financingTypeSlugs.fixedResidential,
        isDefault: true,
      },
      {
        advisorId: advisorIds.davidChen,
        slug: financingTypeSlugs.variableResidential,
        isDefault: false,
      },
      {
        advisorId: advisorIds.davidChen,
        slug: financingTypeSlugs.offPlanFinancing,
        isDefault: false,
      },

      // Fatima Al-Zarooni - Bridge & Mezzanine
      {
        advisorId: advisorIds.fatimaAlZarooni,
        slug: financingTypeSlugs.bridgeMezzanine,
        isDefault: true,
      },
      {
        advisorId: advisorIds.fatimaAlZarooni,
        slug: financingTypeSlugs.commercialMortgage,
        isDefault: false,
      },
    ];

    for (const mapping of mappings) {
      // Find the advisor
      const advisor = await findOneAdvisor({
        where: { id: mapping.advisorId },
        transaction: t,
      });

      if (!advisor) {
        console.log(
          `\x1b[33m⚠ Advisor not found: ${mapping.advisorId}, skipping...\x1b[0m`
        );
        continue;
      }

      // Find the financing type by slug
      const financingType = await findOneFinancingType({
        where: { slug: mapping.slug },
        transaction: t,
      });

      if (!financingType) {
        console.log(
          `\x1b[33m⚠ Financing type not found: ${mapping.slug}, skipping...\x1b[0m`
        );
        continue;
      }

      const existing = await findOneAdvisorFinancingType({
        where: {
          advisor_id: mapping.advisorId,
          financing_type_id: financingType.id,
        },
        transaction: t,
      });

      if (existing) {
        await updateAdvisorFinancingType(
          {
            is_default: mapping.isDefault,
          },
          {
            where: {
              advisor_id: mapping.advisorId,
              financing_type_id: financingType.id,
            },
            transaction: t,
          }
        );

        console.log(
          `\x1b[33m→ Updated advisor-financing type: ${advisor.full_name} - ${mapping.slug}\x1b[0m`
        );
      } else {
        await createAdvisorFinancingType(
          {
            advisor_id: mapping.advisorId,
            financing_type_id: financingType.id,
            is_default: mapping.isDefault,
          },
          { transaction: t }
        );

        console.log(
          `\x1b[32m✓ Created advisor-financing type: ${advisor.full_name} - ${mapping.slug}\x1b[0m`
        );
      }
    }

    await t.commit();
    console.log("\x1b[36m✓ Advisor financing types seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error(
      "\x1b[31m✗ Error seeding advisor financing types:\x1b[0m",
      error
    );
    throw error;
  }
};
