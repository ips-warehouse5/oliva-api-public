// src/seeders/lenderProductCityAvailabilitySeeder.ts
import { findOneLender } from "../repositories/LendersRepository";
import { db } from "../models";
import { findOneLenderProduct } from "../repositories/LenderProductsRepository";
import { findOneCity } from "../repositories/CitiesRepository";

const { sequelize, LenderProducts, City, LenderProductCityAvailability, Lenders } = db as any;

/**
 * Mapping of lender products to cities where they are available
 */
const productCityAvailabilityData = [
  // Emirates NBD Bank Products
  {
    lenderName: "Emirates NBD Bank",
    productCode: "ENBD-FIXED-RES-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "Sharjah", "Ajman", "London", "Singapore", "Mumbai"
    ]
  },
  {
    lenderName: "Emirates NBD Bank",
    productCode: "ENBD-VAR-RES-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah"
    ]
  },
  {
    lenderName: "Emirates NBD Bank",
    productCode: "ENBD-COMM-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "London", "New York", "Singapore"
    ]
  },
  {
    lenderName: "Emirates NBD Bank",
    productCode: "ENBD-OFFPLAN-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "Sharjah"
    ]
  },

  // Dubai Islamic Bank Products
  {
    lenderName: "Dubai Islamic Bank",
    productCode: "DIB-FIXED-RES-SHAR",
    availableCities: [
      "Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ajman", "Riyadh", "Jeddah"
    ]
  },
  {
    lenderName: "Dubai Islamic Bank",
    productCode: "DIB-VAR-RES-SHAR",
    availableCities: [
      "Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Doha", "Kuwait City"
    ]
  },
  {
    lenderName: "Dubai Islamic Bank",
    productCode: "DIB-LEASE-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "Riyadh", "Jeddah", "Doha"
    ]
  },
  {
    lenderName: "Dubai Islamic Bank",
    productCode: "DIB-SELLER-01",
    availableCities: [
      "Dubai", "Sharjah"
    ]
  },
  {
    lenderName: "Dubai Islamic Bank",
    productCode: "DIB-LOMBARD-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "London", "Singapore"
    ]
  },
  {
    lenderName: "Dubai Islamic Bank",
    productCode: "DIB-BRIDGE-01",
    availableCities: [
      "Dubai", "Abu Dhabi", "London", "New York"
    ]
  }
];

/** Utility: color logs */
const c = {
  y: (s: string) => `\x1b[33m${s}\x1b[0m`,
  g: (s: string) => `\x1b[32m${s}\x1b[0m`,
  r: (s: string) => `\x1b[31m${s}\x1b[0m`,
  b: (s: string) => `\x1b[36m${s}\x1b[0m`,
};

export const seedLenderProductCityAvailability = async (): Promise<void> => {
  console.log(c.y("🏦🏙️ Starting Lender Product City Availability seeding..."));

  const tx = await sequelize.transaction();
  try {
    let createdCount = 0;
    let existingCount = 0;
    let skippedCount = 0;

    for (const productData of productCityAvailabilityData) {
      try {
        // Find the lender
        const lender = await findOneLender({
          where: { name: productData.lenderName },
          transaction: tx,
        });

        if (!lender) {
          console.log(c.r(`❌ Lender not found: ${productData.lenderName}`));
          skippedCount++;
          continue;
        }

        // Find the lender product
        const lenderProduct = await findOneLenderProduct({
          where: {
            lender_id: lender.id,
            product_code: productData.productCode
          },
          transaction: tx,
        });

        if (!lenderProduct) {
          console.log(c.r(`❌ Lender product not found: ${productData.productCode} for ${productData.lenderName}`));
          skippedCount++;
          continue;
        }

        console.log(c.b(`🔍 Processing product: ${productData.productCode}`));

        // Process each city for this product
        for (const cityName of productData.availableCities) {
          try {
            // Find city by name (case-insensitive)
            const city = await findOneCity({
              where: sequelize.where(
                sequelize.fn('LOWER', sequelize.col('name')),
                sequelize.fn('LOWER', cityName.trim())
              ),
              transaction: tx,
            });

            if (!city) {
              console.log(c.y(`⚠️  City not found: ${cityName} (skipping for ${productData.productCode})`));
              skippedCount++;
              continue;
            }

            // Create lender product-city availability relationship
            const [availability, availCreated] = await LenderProductCityAvailability.findOrCreate({
              where: {
                lender_product_id: lenderProduct.id,
                city_id: city.id,
                country_id: city.country_id
              },
              defaults: {
                lender_product_id: lenderProduct.id,
                city_id: city.id,
                country_id: city.country_id,
                is_active: true,
              },
              transaction: tx,
            });

            if (availCreated) {
              console.log(c.g(`✅ Added product availability: ${productData.productCode} -> ${cityName}`));
              createdCount++;
            } else {
              console.log(c.y(`↪︎ Product availability exists: ${productData.productCode} -> ${cityName}`));
              existingCount++;
            }
          } catch (cityError) {
            console.log(c.r(`❌ Error processing city ${cityName} for product ${productData.productCode}:`), cityError);
            skippedCount++;
          }
        }
      } catch (productError) {
        console.log(c.r(`❌ Error processing product data for ${productData.lenderName}:`), productError);
        skippedCount++;
      }
    }

    await tx.commit();
    console.log(c.g("🎉 Lender Product City Availability seeding completed successfully!"));
    console.log(c.g(`✅ Created: ${createdCount} relationships`));
    console.log(c.y(`↪︎ Existing: ${existingCount} relationships`));
    console.log(c.r(`⚠️ Skipped: ${skippedCount} items`));
  } catch (error) {
    await tx.rollback();
    console.error(c.r("❌ Error seeding lender product city availability:"), error);
    throw error;
  }
};