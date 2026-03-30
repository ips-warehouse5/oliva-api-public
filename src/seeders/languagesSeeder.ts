import { Op } from "sequelize";
import { db } from "../models";
import {
  createLanguage,
  findOneLanguage,
  updateLanguage,
  findAllLanguage
} from "../repositories/LanguageRepository";

export const seedLanguages = async () => {
  const t = await (db.sequelize as any).transaction(); // ensure atomicity
  try {
    console.log("\x1b[36m🌐 Seeding languages...\x1b[0m");

    const languages = [
      {
        code: "en",
        name: "English",
        native_name: "English",
        is_default: true,
        is_active: true,
      },
      {
        code: "es",
        name: "Spanish",
        native_name: "Español",
        is_default: false,
        is_active: true,
      },
      {
        code: "ru",
        name: "Russian",
        native_name: "Русский",
        is_default: false,
        is_active: true,
      },
      {
        code: "zh",
        name: "Chinese",
        native_name: "中文",
        is_default: false,
        is_active: true,
      },
      {
        code: "hi",
        name: "Hindi",
        native_name: "हिन्दी",
        is_default: false,
        is_active: true,
      },
    ];

    // First, let's drop the problematic constraint if it exists
    try {
      await db.sequelize.query('ALTER TABLE languages DROP CONSTRAINT IF EXISTS languages_single_default_check;', { transaction: t });
      console.log("\x1b[33m→ Dropped problematic constraint\x1b[0m");
    } catch (error) {
      console.log("\x1b[33m→ Constraint may not exist, continuing...\x1b[0m");
    }

    // Process languages in a specific order: default language first, then others
    const defaultLanguage = languages.find(lang => lang.is_default);
    const otherLanguages = languages.filter(lang => !lang.is_default);

    // Process default language first
    if (defaultLanguage) {
      const existing = await findOneLanguage({
        where: { code: defaultLanguage.code },
        transaction: t,
      });

      if (existing) {
        // Update all other languages to not be default first
        await updateLanguage(
          { is_default: false },
          {
            where: { code: { [Op.ne]: defaultLanguage.code } },
            transaction: t
          }
        );

        // Update existing default language
        await updateLanguage(
          {
            name: defaultLanguage.name,
            native_name: defaultLanguage.native_name,
            is_default: true,
            is_active: true,
          },
          {
            where: { code: defaultLanguage.code },
            transaction: t
          }
        );

        console.log(
          `\x1b[33m→ Updated default language: ${defaultLanguage.name} (${defaultLanguage.code})\x1b[0m`
        );
      } else {
        // Set all existing languages to not be default first
        await updateLanguage(
          { is_default: false },
          {
            where: {},
            transaction: t
          }
        );

        // Create new default language
        await createLanguage({ ...defaultLanguage }, { transaction: t });

        console.log(
          `\x1b[32m✓ Created default language: ${defaultLanguage.name} (${defaultLanguage.code})\x1b[0m`
        );
      }
    }

    // Process other languages
    for (const lang of otherLanguages) {
      const existing = await findOneLanguage({
        where: { code: lang.code },
        transaction: t,
      });

      if (existing) {
        // Update existing language
        await updateLanguage(
          {
            name: lang.name,
            native_name: lang.native_name,
            is_default: false, // Explicitly set to false
            is_active: !!lang.is_active,
          },
          {
            where: { code: lang.code },
            transaction: t
          }
        );

        console.log(
          `\x1b[33m→ Updated language: ${lang.name} (${lang.code})\x1b[0m`
        );
      } else {
        // Create new language with is_default explicitly false
        await createLanguage(
          {
            ...lang,
            is_default: false // Explicitly set to false
          },
          { transaction: t }
        );

        console.log(
          `\x1b[32m✓ Created language: ${lang.name} (${lang.code})\x1b[0m`
        );
      }
    }

    await t.commit();
    console.log("\x1b[36m✓ Languages seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding languages:\x1b[0m", error);
    throw error;
  }
};