import express, { Router } from "express";
import generalResponse from "../helpers/generalResponse";
import authRoutes from "./auth";
import languagesRoutes from "./languages";
import financingRoutes from "./financing";
import calculatorRoutes from "./calculator";
import financingCategoriesRoutes from "./financingAdmin";
import financingTypesRoutes from "./financingTypeAdmin";
import lendersRoutes from "./lenderAdmin";
import lenderProductAdminRoutes from "./lenderProductAdmin";
import adminEmploymentStatusRoutes from "./employmentStatusAdmin";
import lenderProductCityAvailabilityAdminRoutes from "./lenderProductCityAvailabilityAdmin";
import financingDocumentAdminRoutes from "./financingDocumentAdmin";
import CountryRoutes from "./country";
import citiesRoutes from "./cities";

import meRoutes from "./me";
import recovery from "./recovery";
import advisorBaseOnFinanceRoutes from "./advisorBaseOnFinance";
import advisorManagementRoutes from "./advisorManagement";
import discovery from "./discovery";
import kycRoutes from "./kyc";
import kybRoutes from "./kyb";

import listings from "./listing";
import offplan from "./offplan";
import resale from "./resale";
import neighbourhood from "./neighborhood";

import closingDocument from "./closingDocument";
import closingProcess from "./closingProcess";
import actionLog from "./actionLog";
import adminNote from "./adminNote";
import deposit from "./deposit";
import offer from "./offer";
import order from "./order";
import paymentSession from "./paymentSession";
import newsLetter from "./newsLetter";
import downloadGuide from "./downloadGuide";

//Admin APIs
import adminAuth from "./admin/adminAuth";
import adminListings from "./admin/listing";
import adminOffplan from "./admin/offplan";
import adminResale from "./admin/resale";
import financeApplication from "./admin/financingApplication";
import financingFeature from "./admin/financingFeature";
import financingRecommendation from "./admin/financingRecommendation";
import financingTranslation from "./admin/financingTranslation";
import waitlistUser from "./admin/waitlistUser";
import developer from "./admin/developer";
import area from "./admin/area";
import areaFacility from "./admin/areaFacility";
import areaMetric from "./admin/areaMetric";
import contact from "./contact";
import promotion from "./admin/promotion";
import agent from "./admin/agent";

const router: Router = express.Router();

router.use("/auth", authRoutes);
router.use("/me", meRoutes);
router.use("/recovery", recovery);
router.use("/discover", discovery);
router.use("/kyc", kycRoutes);
router.use("/kyb", kybRoutes);

// Langauges Routes
router.use("/languages", languagesRoutes);

// Financing Routes
router.use("/financing", financingRoutes);

// Calculator Routes
router.use("/calculator", calculatorRoutes);

// Financing Categories Routes
router.use("/admin-financing", financingCategoriesRoutes);

// Financing Types Routes
router.use("/admin-financing-types", financingTypesRoutes);

// Admin Employment Status Routes
router.use("/admin-employment-status", adminEmploymentStatusRoutes);

// Lenders Routes
router.use("/admin-lenders", lendersRoutes);

// Lender Products Admin Routes
router.use("/admin-lender-products", lenderProductAdminRoutes);

// Lender Product City Availability Admin Routes
router.use(
  "/admin-lender-product-city-availability",
  lenderProductCityAvailabilityAdminRoutes
);

// Financing Document Admin Routes
router.use("/admin-financing-documents", financingDocumentAdminRoutes);

// Country Routes
router.use("/countries", CountryRoutes);

// Cities Routes
router.use("/cities", citiesRoutes);

// Advisor Routes
router.use("/advisors", advisorBaseOnFinanceRoutes);

// Advisor Management Admin Routes
router.use("/admin-advisors", advisorManagementRoutes);

router.use("/closing-documents", closingDocument);

router.use("/closing-processes", closingProcess);

router.use("/action-logs", actionLog);

router.use("/admin-notes", adminNote);

router.use("/deposits", deposit);

router.use("/offers", offer);

router.use("/orders", order);

router.use("/listings", listings);

router.use("/offplan-listings", offplan);

router.use("/resale-listings", resale);

router.use("/neighborhoods", neighbourhood);

router.use("/payment-sessions", paymentSession);

router.use("/admin/listings", adminListings);

router.use("/admin/offplan", adminOffplan);

router.use("/admin/resale", adminResale);

router.use("/admin/financing/applications", financeApplication);

router.use("/admin/financing/features", financingFeature);

router.use("/admin/financing/recommendations", financingRecommendation);

router.use("/admin/financing", financingTranslation);

router.use("/admin/waitlist-users", waitlistUser);

router.use("/admin/developer", developer);

router.use("/admin/area", area);

router.use("/admin/area-facility", areaFacility);

router.use("/admin/area-metric", areaMetric);

router.use("/admin/promotion", promotion);

router.use("/admin/agent", agent);

router.use("/admin/auth", adminAuth);

router.use("/contact-us", contact);

router.use("/newsletter", newsLetter);

router.use("/download-guide", downloadGuide);

// Health check route
router.get("/health", (req, res) => {
  return generalResponse(
    res,
    {
      status: "OK",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
    },
    "API is healthy",
    "success",
    200
  );
});

export const routes = router;
