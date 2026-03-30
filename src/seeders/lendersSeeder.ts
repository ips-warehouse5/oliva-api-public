import { db } from "../models";
import {
  findOneLender,
  createLender,
  updateLender,
} from "../repositories/LendersRepository";
import {
  findOneLenderLang,
  createLenderLang,
  updateLenderLang,
} from "../repositories/LendersLangRepository";
import {
  findOneLenderCityAvailability,
  createLenderCityAvailability,
} from "../repositories/LenderCityAvailabilityRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";

/**
 * Lenders data configuration
 * Configure your lenders + translations here
 */
const lendersData = [
  {
    name: "Emirates NBD Bank",
    logo_asset_url:
      "https://cdn.brandfetch.io/idHL5VpF2b/w/570/h/160/theme/light/logo.png?c=1bxid64Mup7aczewSAYMX&t=1751110942319",
    translations: {
      en: "Emirates NBD Bank",
      ar: "بنك الإمارات دبي الوطني",
      es: "Banco Emirates NBD",
      ru: "Банк Emirates NBD",
    },
    availableCities: [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "Ajman",
      "Ras Al Khaimah",
      "Fujairah",
      "London",
      "New York",
      "Singapore",
      "Mumbai",
      "Shanghai",
      "Paris",
    ],
  },
  {
    name: "Dubai Islamic Bank",
    logo_asset_url:
      "https://cdn.brandfetch.io/idCq5WLprc/w/270/h/88/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1668040868454",
    translations: {
      en: "Dubai Islamic Bank",
      ar: "بنك دبي الإسلامي",
      es: "Banco Islámico de Dubái",
      ru: "Исламский банк Дубая",
    },
    availableCities: [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "Al Ain",
      "Ajman",
      "Riyadh",
      "Jeddah",
      "Doha",
      "Kuwait City",
      "Manama",
      "London",
    ],
  },
];

export const seedLenders = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m🏦 Seeding lenders with translations and city availability...\x1b[0m");

    // Get all language codes from the data
    const languageCodes = Array.from(
      new Set(
        lendersData.flatMap((lender) => Object.keys(lender.translations || {}))
      )
    );

    // Fetch language IDs
    const languageMap: Record<string, string> = {};
    for (const code of languageCodes) {
      const language = await findOneLanguage({
        where: { code },
        transaction: t,
      });
      if (language) {
        languageMap[code] = language.id;
      } else {
        console.log(`\x1b[33m⚠ Language not found: ${code}\x1b[0m`);
      }
    }

    let totalLendersCreated = 0;
    let totalLendersUpdated = 0;
    let totalTranslationsCreated = 0;
    let totalTranslationsUpdated = 0;
    let totalCitiesLinked = 0;

    for (const lenderData of lendersData) {
      // 1) Create or update lender
      const existingLender = await findOneLender({
        where: { name: lenderData.name, deleted_at: null },
        transaction: t,
      });

      let lender;
      if (existingLender) {
        // Update if logo changed
        if (existingLender.logo_asset_url !== lenderData.logo_asset_url) {
          await updateLender(
            { logo_asset_url: lenderData.logo_asset_url },
            {
              where: { id: existingLender.id },
              transaction: t,
            }
          );
          totalLendersUpdated++;
          console.log(
            `\x1b[33m→ Updated lender: ${lenderData.name}\x1b[0m`
          );
        } else {
          console.log(
            `\x1b[33m→ Lender exists: ${lenderData.name}\x1b[0m`
          );
        }
        lender = existingLender;
      } else {
        lender = await createLender(
          {
            name: lenderData.name,
            logo_asset_url: lenderData.logo_asset_url,
          },
          { transaction: t }
        );
        totalLendersCreated++;
        console.log(
          `\x1b[32m✓ Created lender: ${lenderData.name}\x1b[0m`
        );
      }

      // 2) Create or update translations
      const translations = lenderData.translations || {};
      for (const [langCode, translatedName] of Object.entries(translations)) {
        const langId = languageMap[langCode];
        if (!langId) {
          console.log(
            `\x1b[33m⚠ Skipping translation for ${lenderData.name} [${langCode}] - language not found\x1b[0m`
          );
          continue;
        }

        const existingTranslation = await findOneLenderLang({
          where: {
            lender_id: lender.id,
            lang_id: langId,
          },
          transaction: t,
        });

        if (existingTranslation) {
          // Update if name changed
          if (existingTranslation.name !== translatedName) {
            await updateLenderLang(
              { name: translatedName },
              {
                where: { id: existingTranslation.id },
                transaction: t,
              }
            );
            totalTranslationsUpdated++;
            console.log(
              `\x1b[33m→ Updated translation: ${lenderData.name} [${langCode}] -> "${translatedName}"\x1b[0m`
            );
          }
        } else {
          await createLenderLang(
            {
              lender_id: lender.id,
              lang_id: langId,
              name: translatedName,
            },
            { transaction: t }
          );
          totalTranslationsCreated++;
          console.log(
            `\x1b[32m✓ Created translation: ${lenderData.name} [${langCode}] -> "${translatedName}"\x1b[0m`
          );
        }
      }

      // 3) Create city availability
      if (lenderData.availableCities && lenderData.availableCities.length > 0) {
        for (const cityName of lenderData.availableCities) {
          try {
            // Find city by name (case-insensitive)
            const city = await db.City.findOne({
              where: db.sequelize.where(
                db.sequelize.fn("LOWER", db.sequelize.col("name")),
                db.sequelize.fn("LOWER", cityName.trim())
              ),
              transaction: t,
            });

            if (!city) {
              console.log(
                `\x1b[33m⚠ City not found: ${cityName} (skipping for ${lenderData.name})\x1b[0m`
              );
              continue;
            }

            // Check if availability already exists
            const existingAvailability = await findOneLenderCityAvailability({
              where: {
                lender_id: lender.id,
                city_id: city.id,
                country_id: city.country_id,
              },
              transaction: t,
            });

            if (!existingAvailability) {
              await createLenderCityAvailability(
                {
                  lender_id: lender.id,
                  city_id: city.id,
                  country_id: city.country_id,
                  is_active: true,
                },
                { transaction: t }
              );
              totalCitiesLinked++;
              console.log(
                `\x1b[32m✓ Linked city: ${lenderData.name} -> ${cityName}\x1b[0m`
              );
            }
          } catch (cityError) {
            console.log(
              `\x1b[31m✗ Error processing city ${cityName} for ${lenderData.name}:\x1b[0m`,
              cityError
            );
          }
        }
      }
    }

    await t.commit();
    console.log(`\x1b[32m✓ Created ${totalLendersCreated} lenders\x1b[0m`);
    console.log(`\x1b[33m→ Updated ${totalLendersUpdated} lenders\x1b[0m`);
    console.log(`\x1b[32m✓ Created ${totalTranslationsCreated} translations\x1b[0m`);
    console.log(`\x1b[33m→ Updated ${totalTranslationsUpdated} translations\x1b[0m`);
    console.log(`\x1b[32m✓ Linked ${totalCitiesLinked} city availabilities\x1b[0m`);
    console.log("\x1b[36m✓ Lenders seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding lenders:\x1b[0m", error);
    throw error;
  }
};
