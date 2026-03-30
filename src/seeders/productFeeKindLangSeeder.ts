import { Op } from "sequelize";
import { db } from "../models";
import {
  createProductFeeKindLang,
  findOneProductFeeKindLang,
  updateProductFeeKindLang,
} from "../repositories/ProductFeeKindLangRepository";
import { findAllLanguage } from "../repositories/LanguageRepository";
import { findAllProductFeeKind } from "../repositories/ProductFeeKindRepository";

export const seedProductFeeKindsLang = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m🌐 Seeding product fee kinds translations...\x1b[0m");

    // Fee translations matching the actual fee codes from seedFeeKind
    const feeTranslations = {
      en: {
        land_dept_fee: "Land Department / Title Fee",
        oliva_fee: "Oliva Fee",
        property_valuation_fee: "Property Valuation Fee",
        mortgage_pre_approval_fee: "Mortgage Pre-approval Fee",
        mortgage_processing_fee: "Mortgage Processing Fee",
        mortgage_registration_fee: "Mortgage Registration Fee",
        pledge_setup_fee: "Pledge Set-up Fee",
        profit_pre_approval_fee: "Profit Pre-approval Fee",
        profit_arrangement_fee: "Profit Arrangement Fee",
        takaful_insurance_fee: "Takaful (Islamic Insurance)",
        off_plan_registration_fee: "Off-plan Registration Fee",
        land_dept_spa_fee: "Land Dept Fee on SPA",
        seller_note_draft_fee: "Seller Note Draft Fee",
        oqood_fee: "Oqood Registration Fee",
      },
      ar: {
        land_dept_fee: "رسوم دائرة الأراضي / رسوم السند",
        oliva_fee: "رسوم أوليفا",
        property_valuation_fee: "رسوم تقييم العقار",
        mortgage_pre_approval_fee: "رسوم الموافقة المسبقة للرهن العقاري",
        mortgage_processing_fee: "رسوم معالجة الرهن العقاري",
        mortgage_registration_fee: "رسوم تسجيل الرهن العقاري",
        pledge_setup_fee: "رسوم إعداد الرهن",
        profit_pre_approval_fee: "رسوم الموافقة المسبقة للربح",
        profit_arrangement_fee: "رسوم ترتيب الربح",
        takaful_insurance_fee: "التكافل (التأمين الإسلامي)",
        off_plan_registration_fee: "رسوم تسجيل على الخارطة",
        land_dept_spa_fee: "رسوم دائرة الأراضي على اتفاقية البيع والشراء",
        seller_note_draft_fee: "رسوم مسودة مذكرة البائع",
        oqood_fee: "رسوم تسجيل العقود",
      },
      es: {
        land_dept_fee: "Tarifa del Departamento de Tierras / Título",
        oliva_fee: "Tarifa de Oliva",
        property_valuation_fee: "Tarifa de Valuación de Propiedad",
        mortgage_pre_approval_fee: "Tarifa de Pre-aprobación de Hipoteca",
        mortgage_processing_fee: "Tarifa de Procesamiento de Hipoteca",
        mortgage_registration_fee: "Tarifa de Registro de Hipoteca",
        pledge_setup_fee: "Tarifa de Configuración de Garantía",
        profit_pre_approval_fee: "Tarifa de Pre-aprobación de Beneficio",
        profit_arrangement_fee: "Tarifa de Arreglo de Beneficio",
        takaful_insurance_fee: "Takaful (Seguro Islámico)",
        off_plan_registration_fee: "Tarifa de Registro Fuera del Plan",
        land_dept_spa_fee: "Tarifa del Depto. de Tierras en SPA",
        seller_note_draft_fee: "Tarifa de Borrador de Nota del Vendedor",
        oqood_fee: "Tarifa de Registro Oqood",
      },
      hi: {
        land_dept_fee: "भूमि विभाग / शीर्षक शुल्क",
        oliva_fee: "ओलिवा शुल्क",
        property_valuation_fee: "संपत्ति मूल्यांकन शुल्क",
        mortgage_pre_approval_fee: "बंधक पूर्व-स्वीकृति शुल्क",
        mortgage_processing_fee: "बंधक प्रसंस्करण शुल्क",
        mortgage_registration_fee: "बंधक पंजीकरण शुल्क",
        pledge_setup_fee: "प्रतिज्ञा सेटअप शुल्क",
        profit_pre_approval_fee: "लाभ पूर्व-स्वीकृति शुल्क",
        profit_arrangement_fee: "लाभ व्यवस्था शुल्क",
        takaful_insurance_fee: "तकाफुल (इस्लामिक बीमा)",
        off_plan_registration_fee: "ऑफ-प्लान पंजीकरण शुल्क",
        land_dept_spa_fee: "भूमि विभाग शुल्क एसपीए पर",
        seller_note_draft_fee: "विक्रेता नोट ड्राफ्ट शुल्क",
        oqood_fee: "ओकूद पंजीकरण शुल्क",
      },
      ru: {
        land_dept_fee: "Плата за земельный департамент / титул",
        oliva_fee: "Плата Олива",
        property_valuation_fee: "Плата за оценку недвижимости",
        mortgage_pre_approval_fee: "Плата за предварительное одобрение ипотеки",
        mortgage_processing_fee: "Плата за обработку ипотеки",
        mortgage_registration_fee: "Плата за регистрацию ипотеки",
        pledge_setup_fee: "Плата за установку залога",
        profit_pre_approval_fee: "Плата за предварительное одобрение прибыли",
        profit_arrangement_fee: "Плата за оформление прибыли",
        takaful_insurance_fee: "Такафул (исламское страхование)",
        off_plan_registration_fee: "Плата за регистрацию Off-plan",
        land_dept_spa_fee: "Плата земельного департамента за ДКП",
        seller_note_draft_fee: "Плата за черновик записки продавца",
        oqood_fee: "Плата за регистрацию Oqood",
      },
      zh: {
        land_dept_fee: "土地局/产权费用",
        oliva_fee: "Oliva费用",
        property_valuation_fee: "房产评估费",
        mortgage_pre_approval_fee: "按揭预批准费",
        mortgage_processing_fee: "按揭处理费",
        mortgage_registration_fee: "按揭登记费",
        pledge_setup_fee: "质押设置费",
        profit_pre_approval_fee: "利润预批准费",
        profit_arrangement_fee: "利润安排费",
        takaful_insurance_fee: "Takaful（伊斯兰保险）",
        off_plan_registration_fee: "期房登记费",
        land_dept_spa_fee: "土地局SPA费用",
        seller_note_draft_fee: "卖方票据草稿费",
        oqood_fee: "Oqood登记费",
      },
    };

    // Get available languages
    const languages = await findAllLanguage({
      where: { is_active: true },
      transaction: t,
    });

    if (languages.length === 0) {
      console.log(
        "\x1b[33m⚠️  No active languages found. Please seed languages first.\x1b[0m"
      );
      await t.rollback();
      return;
    }

    // Get all fee kinds
    const feeKinds = await findAllProductFeeKind({ transaction: t });

    if (feeKinds.length === 0) {
      console.log(
        "\x1b[33m⚠️  No fee kinds found. Please seed product fee kinds first.\x1b[0m"
      );
      await t.rollback();
      return;
    }

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    // Process each language
    for (const language of languages) {
      const langCode = language.code;
      const translations =
        feeTranslations[langCode as keyof typeof feeTranslations];

      if (!translations) {
        console.log(
          `\x1b[33m→ No translations available for language: ${langCode}, skipping...\x1b[0m`
        );
        continue;
      }

      console.log(
        `\x1b[36m→ Processing ${language.name} (${langCode}) translations...\x1b[0m`
      );

      // Process each fee kind
      for (const feeKind of feeKinds) {
        try {
          const translation =
            translations[feeKind.code as keyof typeof translations];

          if (!translation) {
            console.log(
              `\x1b[33m→ No ${langCode} translation for fee '${feeKind.code}', skipping...\x1b[0m`
            );
            skippedCount++;
            continue;
          }

          const existing = await findOneProductFeeKindLang({
            where: {
              fee_code: feeKind.code,
              lang_id: language.id,
            },
            transaction: t,
          });

          if (existing) {
            await updateProductFeeKindLang(
              { display_name: translation },
              {
                where: {
                  fee_code: feeKind.code,
                  lang_id: language.id,
                },
                transaction: t,
              }
            );
            console.log(
              `\x1b[33m→ Updated ${langCode}: ${feeKind.code} = "${translation}"\x1b[0m`
            );
            updatedCount++;
          } else {
            await createProductFeeKindLang(
              {
                fee_code: feeKind.code,
                lang_id: language.id,
                display_name: translation,
              },
              { transaction: t }
            );
            console.log(
              `\x1b[32m✓ Created ${langCode}: ${feeKind.code} = "${translation}"\x1b[0m`
            );
            createdCount++;
          }
        } catch (error) {
          console.error(
            `\x1b[31m✗ Error processing translation for ${langCode}:${feeKind.code}\x1b[0m`,
            error
          );
          skippedCount++;
        }
      }
    }

    console.log(`\x1b[32m✓ Created ${createdCount} translations\x1b[0m`);
    console.log(`\x1b[34m✓ Updated ${updatedCount} translations\x1b[0m`);
    console.log(`\x1b[35m✓ Skipped ${skippedCount} translations\x1b[0m`);

    await t.commit();
    console.log(
      "\x1b[36m✓ Product fee kinds translations seeding completed\x1b[0m"
    );
  } catch (error) {
    await t.rollback();
    console.error(
      "\x1b[31m✗ Error seeding product fee kinds translations:\x1b[0m",
      error
    );
    throw error;
  }
};
