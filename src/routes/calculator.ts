import express, { Router } from "express";
import {
  estimate,
  compare,
  getCashAtCloseBreakdown,
  getDebtSnapshot,
  getLifetimeCost,
  scenarioAnalysis,
  calculateMortgage,
} from "../controllers/mortgageController";
import validationMiddleware from "@/middlewares/validations";
import { financingCalculationSchema } from "@/helpers/validationSchema/financingCalculationValidation";

const router: Router = express.Router();

// Main calculation endpoints
router.post("/estimate", estimate);
router.post("/compare", compare);

// Feature-specific endpoints
router.post("/cash-at-close/:product_id", getCashAtCloseBreakdown);
router.post("/debt-snapshot/:product_id", getDebtSnapshot);
router.post("/lifetime-cost/:product_id", getLifetimeCost);
router.post(
  "/calculate",
  validationMiddleware(financingCalculationSchema, "body"),
  calculateMortgage
);
// Scenario analysis
router.post("/scenario-analysis", scenarioAnalysis);

export default router;
