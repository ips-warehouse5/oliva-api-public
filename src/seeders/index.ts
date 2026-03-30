// src/seeders/index.ts

import { connectDB, closeConnectionDB } from "../models";
import { seedCities } from "./citiesSeeder";
import { seedCountries } from "./countriesSeeder";
import { seedFinancing } from "./financingSeeder";
import { seedLanguages } from "./languagesSeeder";
import { seedLenderProducts } from "./lenderProductsSeeder";
import { seedLenders } from "./lendersSeeder";
import { seedLenderProductCityAvailability } from "./lenderProductCityAvailabilitySeeder";
import { seedEmploymentStatuses } from "./employmentStatusSeeder";
import { seedLocationFeeRules } from "./locationFeeSeeder";
import { seedProductFeeKindsLang } from "./productFeeKindLangSeeder";
import { seedProductFeeKinds } from "./productFeeKindSeeder";
import { seedDocumentTypes } from "./documentTypesSeeder";
import { seedFinancingDocumentRequirements } from "./financingDocumentRequirementsSeeder";
import { seedAdvisors } from "./advisorsSeeder";
import { seedAdvisorFinancingTypes } from "./advisorFinancingTypeSeeder";
import { seedResidenceStatuses } from "./residentialStatusesSeeder";
import { seedDownPaymentRules } from "./downPaymentSeeder";
import { seedAffordabilityBandsForAllUsers } from "./affordabilityBandSeeder";
import { seedEvents } from "./eventsSeeder";
import { seedSampleListings } from "./listingSeeder";
import { seedInventoryForListings } from "./inventorySeeder";
import { seedFinancingApplications } from "./financingApplicationSeeder";
import { seedFinancingRecommendations } from "./financeRecomendationSeeder";
import { seedCalculatorSessionsForAllUsers } from "./calculatorSessionSeeder";
import { seedFinancingRecoItems } from "./financingRecoItemSeeder";
import { seedListingAddresses } from "./listingAddressSeeder";
import { seedListingFees } from "./listingFeeSeeder";
import { seedKybVerifications } from "./kypVerifycationSeder";
import { seedKybComponents } from "./kybcomponentSeeder";
import { seedKybWebhookEvents } from "./kybWebhookEventsSeeder";
import { seedKycComponents } from "./kycComponentSeeder";
import { seedKycVerifications } from "./kycVerificationSeeder";
import { seedKycWebhookEvents } from "./kycWebhookEventsSeeder";
import { seedListingFinancials } from "./listingFinancialSeeder";
import { seedListingLabels } from "./listingLablesSeeder";
import { seedListingMedia } from "./listingMediaSeeder";
import { seedListingSEO } from "./listingSEOSeeder";
import { seedNeighborhoodInsights } from "./neighborhoodInsightsSeeder";
import { seedPlansForAllListings } from "./offPlanPaymentPlanSeeder";
import { seedOffPlanProjectDetails } from "./offPlanProjectDetailsSeeder";
import { seedOffPlanTimeline } from "./offPlanTimelineSeeder";
import { seedOffPlanUnits } from "./offPlanUnitsSeeder";
import { seedOffers } from "./offerSeeder";
import { seedClosingProcesses } from "./closingProcessesSeeder";
import { seedDeposits } from "./depositsSeeder";
import { seedClosingDocuments } from "./closingDocumentsSeeder";
import { seedActionLogs } from "./actionLogsSeeder";
import { seedPaymentSessions } from "./paymentSessionsSeeder";
import { seedAdminNotes } from "./adminNotesSeeder";
import { seedOrders } from "./orderSeeder";
/**
 * Run all seeders in the correct order to ensure dependencies are satisfied
 */
const runAllSeeders = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log(
      "\x1b[35m=============================================\x1b[35m"
    );
    console.log("\x1b[35m          STARTING DATABASE SEEDING         \x1b[35m");
    console.log(
      "\x1b[35m=============================================\x1b[35m"
    );

    // Seed languages
    await seedLanguages();

    // Seed Finance
    await seedFinancing();

    // Seed countries
    await seedCountries();

    // Seed cities
    await seedCities();

    // Seed lenders
    await seedLenders();

    // Seed employment statuses
    await seedEmploymentStatuses();

    // Seed lender products
    await seedLenderProducts();

    // Seed lender product city availability
    await seedLenderProductCityAvailability();

    // Seed employment statuses
    await seedEmploymentStatuses();

    //seed product fee kinds
    await seedProductFeeKinds();

    await seedProductFeeKindsLang();

    await seedLocationFeeRules();

    // Seed advisors
    await seedAdvisors();

    // Seed advisor financing types
    await seedAdvisorFinancingTypes();

    // Seed document types with translations
    await seedDocumentTypes();

    // Seed financing document requirements
    await seedFinancingDocumentRequirements();

    //residential statuses
    await seedResidenceStatuses();

    //down payment rules
    await seedDownPaymentRules();

    //seed affordability bands for allUsers
    await seedAffordabilityBandsForAllUsers();

    await seedSampleListings(50);

    await seedListingAddresses({ maxListings: 50, dryRun: false });

    await seedListingFees({ maxListings: 50 });

    await seedInventoryForListings(50);

    await seedEvents({ dryRun: false, sampleListingLimit: 50 });

    await seedCalculatorSessionsForAllUsers();

    await seedKybVerifications({ maxUsers: 100, dryRun: false });

    await seedKybComponents({
      maxVerifications: 0,
      perVerification: 3,
      dryRun: false,
    });

    await seedKybWebhookEvents({
      maxVerifications: 0,
      perVerification: 2,
      dryRun: false,
    });

    await seedKycVerifications({ maxUsers: 50, perUser: 1, dryRun: false });

    await seedKycComponents({
      maxVerifications: 0,
      perVerification: 3,
      dryRun: false,
    });

    await seedKycWebhookEvents({
      maxVerifications: 20,
      perVerification: 2,
      dryRun: false,
    });

    await seedFinancingRecommendations({
      perUser: 1,
      maxUsers: 50,
      dryRun: false,
    });

    await seedFinancingRecoItems({
      perReco: 2,
      maxRecos: 200,
      maxProducts: 50,
      dryRun: false,
    });

    await seedFinancingApplications({
      perUser: 2,
      maxUsers: 20,
      maxProducts: 20,
      dryRun: false,
    });

    await seedListingFinancials({ maxListings: 50, dryRun: false });

    await seedListingLabels({
      maxListings: 50,
      dryRun: false,
      ruleVersion: "v1.0",
    });

    await seedListingMedia({
      maxListings: 100,
      dryRun: false,
      photosPerListing: 6,
      includeVideo: true,
    });

    await seedListingSEO({ maxListings: 100, dryRun: false });

    await seedNeighborhoodInsights({
      maxNeighborhoods: 50,
      dryRun: false,
      generateCount: 50,
    });

    await seedPlansForAllListings({
      dryRun: false,
      maxListings: 0,
      plansPerListing: 1,
      deterministicIds: true,
      chunkSize: 200,
    });

    await seedOffPlanProjectDetails({
      dryRun: false,
      maxListings: 0,
      deterministicIds: true,
      chunkSize: 200,
      defaults: {},
    });

    await seedOffPlanTimeline({
      dryRun: false,
      maxListings: 0,
      deterministicIds: true,
      chunkSize: 200,
      defaults: {}, // optionally supply announce_date/sales_date/delivery_date overrides
    });

    await seedOffPlanUnits({
      dryRun: false,
      maxListings: 0,
      deterministicIds: true,
      chunkSize: 200,
      unitsPerListing: 3,
      defaults: {},
    });

    await seedOffers();

    await seedClosingProcesses();

    await seedDeposits();

    await seedActionLogs();

    await seedPaymentSessions();

    await seedAdminNotes();

    await seedClosingDocuments();

    await seedOrders();

    console.log(
      "\x1b[35m=============================================\x1b[35m"
    );
    console.log("\x1b[35m         DATABASE SEEDING COMPLETED         \x1b[35m");
    console.log(
      "\x1b[35m=============================================\x1b[35m"
    );

    // Close database connection
    await closeConnectionDB();
    process.exit(0);
  } catch (error) {
    console.log(
      "\x1b[31m=============================================\x1b[31m"
    );
    console.log("\x1b[31m          DATABASE SEEDING FAILED           \x1b[31m");
    console.log(
      "\x1b[31m=============================================\x1b[31m"
    );
    console.error(error);

    // Close database connection on error
    await closeConnectionDB();
    process.exit(1);
  }
};
runAllSeeders();
