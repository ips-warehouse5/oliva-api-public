import express, { Router } from "express";
import {
  Top3Schema,
  AffordabilitySchema,
  SearchSchema,
  ReasonsSchema,
  EventSchema,
  HistorySchema,
} from "@/helpers/validationSchema/discovery";
import {
  getTop3Controller,
  getAffordabilityController,
  searchListingsController,
  getReasonsController,
  createEventController,
  getHistoryController,
  getAllPropertiesController,
  getTopThreePropertiesController
} from "@/controllers/discoveryController";
import validationMiddleware from "@/middlewares/validations";
import { authMiddleware, optionalAuthMiddleware } from "@/middlewares/auth";

const router: Router = express.Router();

/**
 * endpoint:
 *   name: /discover/for-you
 *   description: Returns top 3 personalized listings for the user (or popular listings for guests)
 */
router.get(
  "/",
  optionalAuthMiddleware,
  getAllPropertiesController
);


router.get(
  "/top-three",
  optionalAuthMiddleware,
  getTopThreePropertiesController
);

router.get(
  "/for-you",
  optionalAuthMiddleware,
  validationMiddleware(Top3Schema, "query"),
  getTop3Controller
);

/**
 * endpoint:
 *   name: /discover/affordability
 *   description: Returns listings within user affordability range
 */
router.post(
  "/affordability",
  authMiddleware,
  validationMiddleware(AffordabilitySchema),
  getAffordabilityController
);

/**
 * endpoint:
 *   name: /discover/search
 *   description: General filtered search for listings
 */
router.get(
  "/search",
  validationMiddleware(SearchSchema, "query"),
  searchListingsController
);

/**
 * endpoint:
 *   name: /discover/reasons/:listingId
 *   description: Explains why a listing was recommended
 */
router.get(
  "/reasons/:listingId",
  authMiddleware,
  validationMiddleware(ReasonsSchema, "query"),
  getReasonsController
);

/**
 * endpoint:
 *   name: /discover/events
 *   description: Capture user events (viewed, shortlisted, dismissed, etc.)
 */
router.post(
  "/events",
  authMiddleware,
  validationMiddleware(EventSchema),
  createEventController
);

/**
 * endpoint:
 *   name: /discover/history
 *   description: Returns last recommendations served to enforce novelty
 */
router.get(
  "/history",
  authMiddleware,
  validationMiddleware(HistorySchema, "query"),
  getHistoryController
);

export default router;
