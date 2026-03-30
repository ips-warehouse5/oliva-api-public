import { Op } from "sequelize";
import { db } from "../models";
import {
  createCountry,
  findOneCountry,
  updateCountry,
  findAllCountry,
} from "../repositories/CountriesRepository";

export const seedCountries = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m🌍 Seeding countries...\x1b[0m");

    const countries = [
      // North America
      {
        name: "United States",
        iso_code: "US",
        flag_url: "https://flagcdn.com/us.svg",
        is_active: true,
      },
      {
        name: "Canada",
        iso_code: "CA",
        flag_url: "https://flagcdn.com/ca.svg",
        is_active: true,
      },
      {
        name: "Mexico",
        iso_code: "MX",
        flag_url: "https://flagcdn.com/mx.svg",
        is_active: true,
      },

      // South America
      {
        name: "Brazil",
        iso_code: "BR",
        flag_url: "https://flagcdn.com/br.svg",
        is_active: true,
      },
      {
        name: "Argentina",
        iso_code: "AR",
        flag_url: "https://flagcdn.com/ar.svg",
        is_active: true,
      },
      {
        name: "Chile",
        iso_code: "CL",
        flag_url: "https://flagcdn.com/cl.svg",
        is_active: true,
      },
      {
        name: "Colombia",
        iso_code: "CO",
        flag_url: "https://flagcdn.com/co.svg",
        is_active: true,
      },
      {
        name: "Peru",
        iso_code: "PE",
        flag_url: "https://flagcdn.com/pe.svg",
        is_active: true,
      },
      {
        name: "Venezuela",
        iso_code: "VE",
        flag_url: "https://flagcdn.com/ve.svg",
        is_active: true,
      },
      {
        name: "Ecuador",
        iso_code: "EC",
        flag_url: "https://flagcdn.com/ec.svg",
        is_active: true,
      },
      {
        name: "Bolivia",
        iso_code: "BO",
        flag_url: "https://flagcdn.com/bo.svg",
        is_active: true,
      },
      {
        name: "Uruguay",
        iso_code: "UY",
        flag_url: "https://flagcdn.com/uy.svg",
        is_active: true,
      },
      {
        name: "Paraguay",
        iso_code: "PY",
        flag_url: "https://flagcdn.com/py.svg",
        is_active: true,
      },

      // Europe
      {
        name: "United Kingdom",
        iso_code: "GB",
        flag_url: "https://flagcdn.com/gb.svg",
        is_active: true,
      },
      {
        name: "Germany",
        iso_code: "DE",
        flag_url: "https://flagcdn.com/de.svg",
        is_active: true,
      },
      {
        name: "France",
        iso_code: "FR",
        flag_url: "https://flagcdn.com/fr.svg",
        is_active: true,
      },
      {
        name: "Italy",
        iso_code: "IT",
        flag_url: "https://flagcdn.com/it.svg",
        is_active: true,
      },
      {
        name: "Spain",
        iso_code: "ES",
        flag_url: "https://flagcdn.com/es.svg",
        is_active: true,
      },
      {
        name: "Russia",
        iso_code: "RU",
        flag_url: "https://flagcdn.com/ru.svg",
        is_active: true,
      },
      {
        name: "Netherlands",
        iso_code: "NL",
        flag_url: "https://flagcdn.com/nl.svg",
        is_active: true,
      },
      {
        name: "Switzerland",
        iso_code: "CH",
        flag_url: "https://flagcdn.com/ch.svg",
        is_active: true,
      },
      {
        name: "Austria",
        iso_code: "AT",
        flag_url: "https://flagcdn.com/at.svg",
        is_active: true,
      },
      {
        name: "Belgium",
        iso_code: "BE",
        flag_url: "https://flagcdn.com/be.svg",
        is_active: true,
      },
      {
        name: "Sweden",
        iso_code: "SE",
        flag_url: "https://flagcdn.com/se.svg",
        is_active: true,
      },
      {
        name: "Norway",
        iso_code: "NO",
        flag_url: "https://flagcdn.com/no.svg",
        is_active: true,
      },
      {
        name: "Denmark",
        iso_code: "DK",
        flag_url: "https://flagcdn.com/dk.svg",
        is_active: true,
      },
      {
        name: "Finland",
        iso_code: "FI",
        flag_url: "https://flagcdn.com/fi.svg",
        is_active: true,
      },
      {
        name: "Poland",
        iso_code: "PL",
        flag_url: "https://flagcdn.com/pl.svg",
        is_active: true,
      },
      {
        name: "Czech Republic",
        iso_code: "CZ",
        flag_url: "https://flagcdn.com/cz.svg",
        is_active: true,
      },
      {
        name: "Portugal",
        iso_code: "PT",
        flag_url: "https://flagcdn.com/pt.svg",
        is_active: true,
      },
      {
        name: "Greece",
        iso_code: "GR",
        flag_url: "https://flagcdn.com/gr.svg",
        is_active: true,
      },
      {
        name: "Hungary",
        iso_code: "HU",
        flag_url: "https://flagcdn.com/hu.svg",
        is_active: true,
      },
      {
        name: "Romania",
        iso_code: "RO",
        flag_url: "https://flagcdn.com/ro.svg",
        is_active: true,
      },
      {
        name: "Ukraine",
        iso_code: "UA",
        flag_url: "https://flagcdn.com/ua.svg",
        is_active: true,
      },

      // Asia
      {
        name: "China",
        iso_code: "CN",
        flag_url: "https://flagcdn.com/cn.svg",
        is_active: true,
      },
      {
        name: "India",
        iso_code: "IN",
        flag_url: "https://flagcdn.com/in.svg",
        is_active: true,
      },
      {
        name: "Japan",
        iso_code: "JP",
        flag_url: "https://flagcdn.com/jp.svg",
        is_active: true,
      },
      {
        name: "South Korea",
        iso_code: "KR",
        flag_url: "https://flagcdn.com/kr.svg",
        is_active: true,
      },
      {
        name: "Indonesia",
        iso_code: "ID",
        flag_url: "https://flagcdn.com/id.svg",
        is_active: true,
      },
      {
        name: "Thailand",
        iso_code: "TH",
        flag_url: "https://flagcdn.com/th.svg",
        is_active: true,
      },
      {
        name: "Vietnam",
        iso_code: "VN",
        flag_url: "https://flagcdn.com/vn.svg",
        is_active: true,
      },
      {
        name: "Philippines",
        iso_code: "PH",
        flag_url: "https://flagcdn.com/ph.svg",
        is_active: true,
      },
      {
        name: "Malaysia",
        iso_code: "MY",
        flag_url: "https://flagcdn.com/my.svg",
        is_active: true,
      },
      {
        name: "Singapore",
        iso_code: "SG",
        flag_url: "https://flagcdn.com/sg.svg",
        is_active: true,
      },
      {
        name: "Taiwan",
        iso_code: "TW",
        flag_url: "https://flagcdn.com/tw.svg",
        is_active: true,
      },
      {
        name: "Pakistan",
        iso_code: "PK",
        flag_url: "https://flagcdn.com/pk.svg",
        is_active: true,
      },
      {
        name: "Bangladesh",
        iso_code: "BD",
        flag_url: "https://flagcdn.com/bd.svg",
        is_active: true,
      },
      {
        name: "Sri Lanka",
        iso_code: "LK",
        flag_url: "https://flagcdn.com/lk.svg",
        is_active: true,
      },
      {
        name: "Turkey",
        iso_code: "TR",
        flag_url: "https://flagcdn.com/tr.svg",
        is_active: true,
      },

      // Middle East
      {
        name: "Saudi Arabia",
        iso_code: "SA",
        flag_url: "https://flagcdn.com/sa.svg",
        is_active: true,
      },
      {
        name: "United Arab Emirates",
        iso_code: "AE",
        flag_url: "https://flagcdn.com/ae.svg",
        is_active: true,
      },
      {
        name: "Israel",
        iso_code: "IL",
        flag_url: "https://flagcdn.com/il.svg",
        is_active: true,
      },
      {
        name: "Iran",
        iso_code: "IR",
        flag_url: "https://flagcdn.com/ir.svg",
        is_active: true,
      },
      {
        name: "Iraq",
        iso_code: "IQ",
        flag_url: "https://flagcdn.com/iq.svg",
        is_active: true,
      },
      {
        name: "Jordan",
        iso_code: "JO",
        flag_url: "https://flagcdn.com/jo.svg",
        is_active: true,
      },
      {
        name: "Kuwait",
        iso_code: "KW",
        flag_url: "https://flagcdn.com/kw.svg",
        is_active: true,
      },
      {
        name: "Qatar",
        iso_code: "QA",
        flag_url: "https://flagcdn.com/qa.svg",
        is_active: true,
      },
      {
        name: "Lebanon",
        iso_code: "LB",
        flag_url: "https://flagcdn.com/lb.svg",
        is_active: true,
      },

      // Africa
      {
        name: "South Africa",
        iso_code: "ZA",
        flag_url: "https://flagcdn.com/za.svg",
        is_active: true,
      },
      {
        name: "Nigeria",
        iso_code: "NG",
        flag_url: "https://flagcdn.com/ng.svg",
        is_active: true,
      },
      {
        name: "Egypt",
        iso_code: "EG",
        flag_url: "https://flagcdn.com/eg.svg",
        is_active: true,
      },
      {
        name: "Kenya",
        iso_code: "KE",
        flag_url: "https://flagcdn.com/ke.svg",
        is_active: true,
      },
      {
        name: "Morocco",
        iso_code: "MA",
        flag_url: "https://flagcdn.com/ma.svg",
        is_active: true,
      },
      {
        name: "Ghana",
        iso_code: "GH",
        flag_url: "https://flagcdn.com/gh.svg",
        is_active: true,
      },
      {
        name: "Ethiopia",
        iso_code: "ET",
        flag_url: "https://flagcdn.com/et.svg",
        is_active: true,
      },
      {
        name: "Tanzania",
        iso_code: "TZ",
        flag_url: "https://flagcdn.com/tz.svg",
        is_active: true,
      },
      {
        name: "Uganda",
        iso_code: "UG",
        flag_url: "https://flagcdn.com/ug.svg",
        is_active: true,
      },
      {
        name: "Algeria",
        iso_code: "DZ",
        flag_url: "https://flagcdn.com/dz.svg",
        is_active: true,
      },
      {
        name: "Tunisia",
        iso_code: "TN",
        flag_url: "https://flagcdn.com/tn.svg",
        is_active: true,
      },

      // Oceania
      {
        name: "Australia",
        iso_code: "AU",
        flag_url: "https://flagcdn.com/au.svg",
        is_active: true,
      },
      {
        name: "New Zealand",
        iso_code: "NZ",
        flag_url: "https://flagcdn.com/nz.svg",
        is_active: true,
      },

      // Additional countries
      {
        name: "Democratic Republic of the Congo",
        iso_code: "CD",
        flag_url: "https://flagcdn.com/cd.svg",
        is_active: true,
      },
    ];

    console.log(`\x1b[33m→ Processing ${countries.length} countries...\x1b[0m`);

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const countryData of countries) {
      try {
        // Clean and validate data
        const countryName = countryData.name?.trim();
        const isoCode = countryData.iso_code?.trim()?.toUpperCase();

        if (!countryName || !isoCode) {
          console.log(
            `\x1b[31m✗ Skipping invalid country data: ${JSON.stringify(
              countryData
            )}\x1b[0m`
          );
          skippedCount++;
          continue;
        }

        // Check if country already exists
        const existingCountry = await findOneCountry({
          where: {
            [Op.or]: [{ iso_code: isoCode }, { name: countryName }],
          },
          transaction: t,
        });

        const countryPayload = {
          name: countryName,
          iso_code: isoCode,
          flag_url: countryData.flag_url,
          is_active: countryData.is_active,
        };

        if (existingCountry) {
          // Update existing country
          await updateCountry(countryPayload, {
            where: { id: existingCountry.id },
            transaction: t,
          });
          updatedCount++;
          console.log(
            `\x1b[33m→ Updated country: ${countryName} (${isoCode})\x1b[0m`
          );
        } else {
          // Create new country
          await createCountry(countryPayload, { transaction: t });
          createdCount++;
          console.log(
            `\x1b[32m✓ Created country: ${countryName} (${isoCode})\x1b[0m`
          );
        }
      } catch (error) {
        console.error(
          `\x1b[31m✗ Error processing country ${countryData.name}:\x1b[0m`,
          error
        );
        skippedCount++;
      }
    }

    await t.commit();

    console.log("\x1b[36m✅ Countries seeding completed\x1b[0m");
    console.log(`\x1b[32m✅ Created: ${createdCount} countries\x1b[0m`);
    console.log(`\x1b[33m⟳ Updated: ${updatedCount} countries\x1b[0m`);
    console.log(`\x1b[31m⚠ Skipped: ${skippedCount} countries\x1b[0m`);
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding countries:\x1b[0m", error);
    throw error;
  }
};
