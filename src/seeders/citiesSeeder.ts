import { Op } from "sequelize";
import { db } from "../models";

import { findOneCountry } from "../repositories/CountriesRepository";
import {
  createCity,
  findOneCity,
  updateCity,
} from "../repositories/CitiesRepository";

// ISO 3166-1 alpha-2 to alpha-3 mapping for common countries
const iso2to3Map: { [key: string]: string } = {
  AD: "AND",
  AE: "ARE",
  AF: "AFG",
  AG: "ATG",
  AI: "AIA",
  AL: "ALB",
  AM: "ARM",
  AO: "AGO",
  AQ: "ATA",
  AR: "ARG",
  AS: "ASM",
  AT: "AUT",
  AU: "AUS",
  AW: "ABW",
  AX: "ALA",
  AZ: "AZE",
  BA: "BIH",
  BB: "BRB",
  BD: "BGD",
  BE: "BEL",
  BF: "BFA",
  BG: "BGR",
  BH: "BHR",
  BI: "BDI",
  BJ: "BEN",
  BL: "BLM",
  BM: "BMU",
  BN: "BRN",
  BO: "BOL",
  BQ: "BES",
  BR: "BRA",
  BS: "BHS",
  BT: "BTN",
  BV: "BVT",
  BW: "BWA",
  BY: "BLR",
  BZ: "BLZ",
  CA: "CAN",
  CC: "CCK",
  CD: "COD",
  CF: "CAF",
  CG: "COG",
  CH: "CHE",
  CI: "CIV",
  CK: "COK",
  CL: "CHL",
  CM: "CMR",
  CN: "CHN",
  CO: "COL",
  CR: "CRI",
  CU: "CUB",
  CV: "CPV",
  CW: "CUW",
  CX: "CXR",
  CY: "CYP",
  CZ: "CZE",
  DE: "DEU",
  DJ: "DJI",
  DK: "DNK",
  DM: "DMA",
  DO: "DOM",
  DZ: "DZA",
  EC: "ECU",
  EE: "EST",
  EG: "EGY",
  EH: "ESH",
  ER: "ERI",
  ES: "ESP",
  ET: "ETH",
  FI: "FIN",
  FJ: "FJI",
  FK: "FLK",
  FM: "FSM",
  FO: "FRO",
  FR: "FRA",
  GA: "GAB",
  GB: "GBR",
  GD: "GRD",
  GE: "GEO",
  GF: "GUF",
  GG: "GGY",
  GH: "GHA",
  GI: "GIB",
  GL: "GRL",
  GM: "GMB",
  GN: "GIN",
  GP: "GLP",
  GQ: "GNQ",
  GR: "GRC",
  GS: "SGS",
  GT: "GTM",
  GU: "GUM",
  GW: "GNB",
  GY: "GUY",
  HK: "HKG",
  HM: "HMD",
  HN: "HND",
  HR: "HRV",
  HT: "HTI",
  HU: "HUN",
  ID: "IDN",
  IE: "IRL",
  IL: "ISR",
  IM: "IMN",
  IN: "IND",
  IO: "IOT",
  IQ: "IRQ",
  IR: "IRN",
  IS: "ISL",
  IT: "ITA",
  JE: "JEY",
  JM: "JAM",
  JO: "JOR",
  JP: "JPN",
  KE: "KEN",
  KG: "KGZ",
  KH: "KHM",
  KI: "KIR",
  KM: "COM",
  KN: "KNA",
  KP: "PRK",
  KR: "KOR",
  KW: "KWT",
  KY: "CYM",
  KZ: "KAZ",
  LA: "LAO",
  LB: "LBN",
  LC: "LCA",
  LI: "LIE",
  LK: "LKA",
  LR: "LBR",
  LS: "LSO",
  LT: "LTU",
  LU: "LUX",
  LV: "LVA",
  LY: "LBY",
  MA: "MAR",
  MC: "MCO",
  MD: "MDA",
  ME: "MNE",
  MF: "MAF",
  MG: "MDG",
  MH: "MHL",
  MK: "MKD",
  ML: "MLI",
  MM: "MMR",
  MN: "MNG",
  MO: "MAC",
  MP: "MNP",
  MQ: "MTQ",
  MR: "MRT",
  MS: "MSR",
  MT: "MLT",
  MU: "MUS",
  MV: "MDV",
  MW: "MWI",
  MX: "MEX",
  MY: "MYS",
  MZ: "MOZ",
  NA: "NAM",
  NC: "NCL",
  NE: "NER",
  NF: "NFK",
  NG: "NGA",
  NI: "NIC",
  NL: "NLD",
  NO: "NOR",
  NP: "NPL",
  NR: "NRU",
  NU: "NIU",
  NZ: "NZL",
  OM: "OMN",
  PA: "PAN",
  PE: "PER",
  PF: "PYF",
  PG: "PNG",
  PH: "PHL",
  PK: "PAK",
  PL: "POL",
  PM: "SPM",
  PN: "PCN",
  PR: "PRI",
  PS: "PSE",
  PT: "PRT",
  PW: "PLW",
  PY: "PRY",
  QA: "QAT",
  RE: "REU",
  RO: "ROU",
  RS: "SRB",
  RU: "RUS",
  RW: "RWA",
  SA: "SAU",
  SB: "SLB",
  SC: "SYC",
  SD: "SDN",
  SE: "SWE",
  SG: "SGP",
  SH: "SHN",
  SI: "SVN",
  SJ: "SJM",
  SK: "SVK",
  SL: "SLE",
  SM: "SMR",
  SN: "SEN",
  SO: "SOM",
  SR: "SUR",
  SS: "SSD",
  ST: "STP",
  SV: "SLV",
  SX: "SXM",
  SY: "SYR",
  SZ: "SWZ",
  TC: "TCA",
  TD: "TCD",
  TF: "ATF",
  TG: "TGO",
  TH: "THA",
  TJ: "TJK",
  TK: "TKL",
  TL: "TLS",
  TM: "TKM",
  TN: "TUN",
  TO: "TON",
  TR: "TUR",
  TT: "TTO",
  TV: "TUV",
  TW: "TWN",
  TZ: "TZA",
  UA: "UKR",
  UG: "UGA",
  UM: "UMI",
  US: "USA",
  UY: "URY",
  UZ: "UZB",
  VA: "VAT",
  VC: "VCT",
  VE: "VEN",
  VG: "VGB",
  VI: "VIR",
  VN: "VNM",
  VU: "VUT",
  WF: "WLF",
  WS: "WSM",
  YE: "YEM",
  YT: "MYT",
  ZA: "ZAF",
  ZM: "ZMB",
  ZW: "ZWE",
};

export const seedCities = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m🏙️ Seeding cities...\x1b[0m");

    // Major cities data organized by country
    const citiesData = [
      // China (CN)
      { name: "Shanghai", country_code: "CN", is_active: true },
      { name: "Beijing", country_code: "CN", is_active: true },
      { name: "Shenzhen", country_code: "CN", is_active: true },
      { name: "Chongqing", country_code: "CN", is_active: true },
      { name: "Guangzhou", country_code: "CN", is_active: true },
      { name: "Tianjin", country_code: "CN", is_active: true },
      { name: "Wuhan", country_code: "CN", is_active: true },
      { name: "Nanjing", country_code: "CN", is_active: true },
      { name: "Hangzhou", country_code: "CN", is_active: true },
      { name: "Chengdu", country_code: "CN", is_active: true },

      // India (IN)
      { name: "Mumbai", country_code: "IN", is_active: true },
      { name: "Delhi", country_code: "IN", is_active: true },
      { name: "Bangalore", country_code: "IN", is_active: true },
      { name: "Hyderabad", country_code: "IN", is_active: true },
      { name: "Ahmedabad", country_code: "IN", is_active: true },
      { name: "Chennai", country_code: "IN", is_active: true },
      { name: "Kolkata", country_code: "IN", is_active: true },
      { name: "Surat", country_code: "IN", is_active: true },
      { name: "Pune", country_code: "IN", is_active: true },
      { name: "Jaipur", country_code: "IN", is_active: true },

      // United States (US)
      { name: "New York", country_code: "US", is_active: true },
      { name: "Los Angeles", country_code: "US", is_active: true },
      { name: "Chicago", country_code: "US", is_active: true },
      { name: "Houston", country_code: "US", is_active: true },
      { name: "Phoenix", country_code: "US", is_active: true },
      { name: "Philadelphia", country_code: "US", is_active: true },
      { name: "San Antonio", country_code: "US", is_active: true },
      { name: "San Diego", country_code: "US", is_active: true },
      { name: "Dallas", country_code: "US", is_active: true },
      { name: "San Jose", country_code: "US", is_active: true },

      // Brazil (BR)
      { name: "São Paulo", country_code: "BR", is_active: true },
      { name: "Rio de Janeiro", country_code: "BR", is_active: true },
      { name: "Salvador", country_code: "BR", is_active: true },
      { name: "Brasília", country_code: "BR", is_active: true },
      { name: "Fortaleza", country_code: "BR", is_active: true },
      { name: "Belo Horizonte", country_code: "BR", is_active: true },
      { name: "Manaus", country_code: "BR", is_active: true },
      { name: "Curitiba", country_code: "BR", is_active: true },
      { name: "Recife", country_code: "BR", is_active: true },
      { name: "Porto Alegre", country_code: "BR", is_active: true },

      // Russia (RU)
      { name: "Moscow", country_code: "RU", is_active: true },
      { name: "Saint Petersburg", country_code: "RU", is_active: true },
      { name: "Novosibirsk", country_code: "RU", is_active: true },
      { name: "Yekaterinburg", country_code: "RU", is_active: true },
      { name: "Nizhny Novgorod", country_code: "RU", is_active: true },
      { name: "Kazan", country_code: "RU", is_active: true },
      { name: "Chelyabinsk", country_code: "RU", is_active: true },
      { name: "Omsk", country_code: "RU", is_active: true },
      { name: "Samara", country_code: "RU", is_active: true },
      { name: "Rostov-on-Don", country_code: "RU", is_active: true },

      // Japan (JP)
      { name: "Tokyo", country_code: "JP", is_active: true },
      { name: "Yokohama", country_code: "JP", is_active: true },
      { name: "Osaka", country_code: "JP", is_active: true },
      { name: "Nagoya", country_code: "JP", is_active: true },
      { name: "Sapporo", country_code: "JP", is_active: true },
      { name: "Fukuoka", country_code: "JP", is_active: true },
      { name: "Kobe", country_code: "JP", is_active: true },
      { name: "Kawasaki", country_code: "JP", is_active: true },
      { name: "Kyoto", country_code: "JP", is_active: true },
      { name: "Saitama", country_code: "JP", is_active: true },

      // Mexico (MX)
      { name: "Mexico City", country_code: "MX", is_active: true },
      { name: "Guadalajara", country_code: "MX", is_active: true },
      { name: "Monterrey", country_code: "MX", is_active: true },
      { name: "Puebla", country_code: "MX", is_active: true },
      { name: "Tijuana", country_code: "MX", is_active: true },
      { name: "León", country_code: "MX", is_active: true },
      { name: "Juárez", country_code: "MX", is_active: true },
      { name: "Torreón", country_code: "MX", is_active: true },
      { name: "Querétaro", country_code: "MX", is_active: true },
      { name: "San Luis Potosí", country_code: "MX", is_active: true },

      // Germany (DE)
      { name: "Berlin", country_code: "DE", is_active: true },
      { name: "Hamburg", country_code: "DE", is_active: true },
      { name: "Munich", country_code: "DE", is_active: true },
      { name: "Cologne", country_code: "DE", is_active: true },
      { name: "Frankfurt am Main", country_code: "DE", is_active: true },
      { name: "Stuttgart", country_code: "DE", is_active: true },
      { name: "Düsseldorf", country_code: "DE", is_active: true },
      { name: "Dortmund", country_code: "DE", is_active: true },
      { name: "Essen", country_code: "DE", is_active: true },
      { name: "Leipzig", country_code: "DE", is_active: true },

      // United Kingdom (GB)
      { name: "London", country_code: "GB", is_active: true },
      { name: "Birmingham", country_code: "GB", is_active: true },
      { name: "Manchester", country_code: "GB", is_active: true },
      { name: "Leeds", country_code: "GB", is_active: true },
      { name: "Glasgow", country_code: "GB", is_active: true },
      { name: "Sheffield", country_code: "GB", is_active: true },
      { name: "Bradford", country_code: "GB", is_active: true },
      { name: "Liverpool", country_code: "GB", is_active: true },
      { name: "Edinburgh", country_code: "GB", is_active: true },
      { name: "Bristol", country_code: "GB", is_active: true },

      // France (FR)
      { name: "Paris", country_code: "FR", is_active: true },
      { name: "Marseille", country_code: "FR", is_active: true },
      { name: "Lyon", country_code: "FR", is_active: true },
      { name: "Toulouse", country_code: "FR", is_active: true },
      { name: "Nice", country_code: "FR", is_active: true },
      { name: "Nantes", country_code: "FR", is_active: true },
      { name: "Montpellier", country_code: "FR", is_active: true },
      { name: "Strasbourg", country_code: "FR", is_active: true },
      { name: "Bordeaux", country_code: "FR", is_active: true },
      { name: "Lille", country_code: "FR", is_active: true },

      // Canada (CA)
      { name: "Toronto", country_code: "CA", is_active: true },
      { name: "Montreal", country_code: "CA", is_active: true },
      { name: "Calgary", country_code: "CA", is_active: true },
      { name: "Ottawa", country_code: "CA", is_active: true },
      { name: "Edmonton", country_code: "CA", is_active: true },
      { name: "Mississauga", country_code: "CA", is_active: true },
      { name: "Winnipeg", country_code: "CA", is_active: true },
      { name: "Vancouver", country_code: "CA", is_active: true },
      { name: "Brampton", country_code: "CA", is_active: true },
      { name: "Hamilton", country_code: "CA", is_active: true },

      // Australia (AU)
      { name: "Sydney", country_code: "AU", is_active: true },
      { name: "Melbourne", country_code: "AU", is_active: true },
      { name: "Brisbane", country_code: "AU", is_active: true },
      { name: "Perth", country_code: "AU", is_active: true },
      { name: "Adelaide", country_code: "AU", is_active: true },
      { name: "Gold Coast", country_code: "AU", is_active: true },
      { name: "Newcastle", country_code: "AU", is_active: true },
      { name: "Canberra", country_code: "AU", is_active: true },
      { name: "Sunshine Coast", country_code: "AU", is_active: true },
      { name: "Wollongong", country_code: "AU", is_active: true },

      // South Korea (KR)
      { name: "Seoul", country_code: "KR", is_active: true },
      { name: "Busan", country_code: "KR", is_active: true },
      { name: "Incheon", country_code: "KR", is_active: true },
      { name: "Daegu", country_code: "KR", is_active: true },
      { name: "Daejeon", country_code: "KR", is_active: true },
      { name: "Gwangju", country_code: "KR", is_active: true },
      { name: "Suwon", country_code: "KR", is_active: true },
      { name: "Ulsan", country_code: "KR", is_active: true },
      { name: "Changwon", country_code: "KR", is_active: true },
      { name: "Goyang", country_code: "KR", is_active: true },

      // Turkey (TR)
      { name: "Istanbul", country_code: "TR", is_active: true },
      { name: "Ankara", country_code: "TR", is_active: true },
      { name: "İzmir", country_code: "TR", is_active: true },
      { name: "Bursa", country_code: "TR", is_active: true },
      { name: "Adana", country_code: "TR", is_active: true },
      { name: "Gaziantep", country_code: "TR", is_active: true },
      { name: "Konya", country_code: "TR", is_active: true },
      { name: "Şanlıurfa", country_code: "TR", is_active: true },
      { name: "Mersin", country_code: "TR", is_active: true },
      { name: "Diyarbakır", country_code: "TR", is_active: true },

      // Nigeria (NG)
      { name: "Lagos", country_code: "NG", is_active: true },
      { name: "Kano", country_code: "NG", is_active: true },
      { name: "Ibadan", country_code: "NG", is_active: true },
      { name: "Abuja", country_code: "NG", is_active: true },
      { name: "Port Harcourt", country_code: "NG", is_active: true },
      { name: "Benin City", country_code: "NG", is_active: true },
      { name: "Maiduguri", country_code: "NG", is_active: true },
      { name: "Zaria", country_code: "NG", is_active: true },
      { name: "Aba", country_code: "NG", is_active: true },
      { name: "Jos", country_code: "NG", is_active: true },

      // South Africa (ZA)
      { name: "Cape Town", country_code: "ZA", is_active: true },
      { name: "Johannesburg", country_code: "ZA", is_active: true },
      { name: "Durban", country_code: "ZA", is_active: true },
      { name: "Pretoria", country_code: "ZA", is_active: true },
      { name: "Port Elizabeth", country_code: "ZA", is_active: true },
      { name: "Pietermaritzburg", country_code: "ZA", is_active: true },
      { name: "Benoni", country_code: "ZA", is_active: true },
      { name: "Tembisa", country_code: "ZA", is_active: true },
      { name: "East London", country_code: "ZA", is_active: true },
      { name: "Vereeniging", country_code: "ZA", is_active: true },

      // Argentina (AR)
      { name: "Buenos Aires", country_code: "AR", is_active: true },
      { name: "Córdoba", country_code: "AR", is_active: true },
      { name: "Rosario", country_code: "AR", is_active: true },
      { name: "Mendoza", country_code: "AR", is_active: true },
      { name: "San Miguel de Tucumán", country_code: "AR", is_active: true },
      { name: "La Plata", country_code: "AR", is_active: true },
      { name: "Mar del Plata", country_code: "AR", is_active: true },
      { name: "Quilmes", country_code: "AR", is_active: true },
      { name: "Salta", country_code: "AR", is_active: true },
      { name: "Santa Fe", country_code: "AR", is_active: true },

      // Additional major cities from various countries
      { name: "Bangkok", country_code: "TH", is_active: true },
      { name: "Jakarta", country_code: "ID", is_active: true },
      { name: "Manila", country_code: "PH", is_active: true },
      { name: "Ho Chi Minh City", country_code: "VN", is_active: true },
      { name: "Singapore", country_code: "SG", is_active: true },
      { name: "Dubai", country_code: "AE", is_active: true },
      { name: "Abu Dhabi", country_code: "AE", is_active: true },
      { name: "Cairo", country_code: "EG", is_active: true },
      { name: "Tehran", country_code: "IR", is_active: true },
      { name: "Baghdad", country_code: "IQ", is_active: true },
      { name: "Riyadh", country_code: "SA", is_active: true },
    ];

    console.log(`\x1b[33m→ Processing ${citiesData.length} cities...\x1b[0m`);

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const cityData of citiesData) {
      try {
        // Clean and validate data
        const cityName = cityData.name?.trim();
        const countryCode = cityData.country_code?.trim()?.toUpperCase();

        if (!cityName || !countryCode) {
          console.log(
            `\x1b[31m✗ Skipping invalid city data: ${JSON.stringify(
              cityData
            )}\x1b[0m`
          );
          skippedCount++;
          continue;
        }

        // Find country by ISO code (try both 2-letter and 3-letter codes)
        let country = await findOneCountry({
          where: {
            [Op.or]: [
              { iso_code: countryCode },
              { iso_code: iso2to3Map[countryCode] || countryCode },
            ],
          },
          transaction: t,
        });

        if (!country) {
          console.log(
            `\x1b[31m✗ Country not found for code: ${countryCode} (city: ${cityName})\x1b[0m`
          );
          skippedCount++;
          continue;
        }

        // Check if city already exists
        const existingCity = await findOneCity({
          where: {
            name: cityName,
            country_id: country.id,
          },
          transaction: t,
        });

        const cityPayload = {
          country_id: country.id,
          name: cityName,
          iso_code: null,
          is_active: cityData.is_active,
        };

        if (existingCity) {
          // Update existing city
          await updateCity(cityPayload, {
            where: { id: existingCity.id },
            transaction: t,
          });
          updatedCount++;
          console.log(
            `\x1b[33m→ Updated city: ${cityName} (${countryCode})\x1b[0m`
          );
        } else {
          // Create new city
          await createCity(cityPayload, { transaction: t });
          createdCount++;
          console.log(
            `\x1b[32m✓ Created city: ${cityName} (${countryCode})\x1b[0m`
          );
        }
      } catch (error) {
        console.error(
          `\x1b[31m✗ Error processing city ${cityData.name}:\x1b[0m`,
          error
        );
        skippedCount++;
      }
    }

    await t.commit();

    console.log("\x1b[36m✅ Cities seeding completed\x1b[0m");
    console.log(`\x1b[32m✅ Created: ${createdCount} cities\x1b[0m`);
    console.log(`\x1b[33m⟳ Updated: ${updatedCount} cities\x1b[0m`);
    console.log(`\x1b[31m⚠ Skipped: ${skippedCount} cities\x1b[0m`);
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding cities:\x1b[0m", error);
    throw error;
  }
};
