import {
  createLenderProductCityAvailability,
  deleteLenderProductCityAvailability,
  getAllLenderProductCityAvailabilities,
  getLenderProductCityAvailabilityById,
  updateLenderProductCityAvailability,
  getLenderProductAvailabilitiesByCity,
  getCityAvailabilitiesByLenderProduct,
  bulkCreateLenderProductCityAvailabilities,
} from "@/controllers/lenderProductCityAvailabilityAdminController";
import {
  CreateLenderProductCityAvailabilitySchema,
  GetAllLenderProductCityAvailabilitiesSchema,
  GetLenderProductCityAvailabilityByIdSchema,
  UpdateLenderProductCityAvailabilitySchema,
  GetAvailabilitiesByCitySchema,
  GetAvailabilitiesByLenderProductSchema,
  BulkCreateLenderProductCityAvailabilitiesSchema,
} from "@/helpers/validationSchema/lenderProductCityAvailabilityValidation";
import validationMiddleware from "@/middlewares/validations";
import express, { Router } from "express";

const router: Router = express.Router();

// POST /api/admin-lender-product-city-availability - Create a new lender product city availability
router.post(
  "/",
  validationMiddleware(CreateLenderProductCityAvailabilitySchema, "body"),
  createLenderProductCityAvailability
);

// POST /api/admin-lender-product-city-availability/bulk - Bulk create lender product city availabilities
router.post(
  "/bulk",
  validationMiddleware(BulkCreateLenderProductCityAvailabilitiesSchema, "body"),
  bulkCreateLenderProductCityAvailabilities
);

// GET /api/admin-lender-product-city-availability - Get all lender product city availabilities with pagination
router.get(
  "/",
  validationMiddleware(GetAllLenderProductCityAvailabilitiesSchema, "query"),
  getAllLenderProductCityAvailabilities
);

// GET /api/admin-lender-product-city-availability/by-city/:city_id - Get lender product availabilities by city
router.get(
  "/by-city/:city_id",
  validationMiddleware(GetAvailabilitiesByCitySchema, "params"),
  getLenderProductAvailabilitiesByCity
);

// GET /api/admin-lender-product-city-availability/by-lender-product/:lender_product_id - Get city availabilities by lender product
router.get(
  "/by-lender-product/:lender_product_id",
  validationMiddleware(GetAvailabilitiesByLenderProductSchema, "params"),
  getCityAvailabilitiesByLenderProduct
);

// GET /api/admin-lender-product-city-availability/:id - Get lender product city availability by ID
router.get(
  "/:id",
  validationMiddleware(GetLenderProductCityAvailabilityByIdSchema, "params"),
  getLenderProductCityAvailabilityById
);

// PUT /api/admin-lender-product-city-availability/:id - Update lender product city availability
router.put(
  "/:id",
  validationMiddleware(GetLenderProductCityAvailabilityByIdSchema, "params"),
  validationMiddleware(UpdateLenderProductCityAvailabilitySchema, "body"),
  updateLenderProductCityAvailability
);

// DELETE /api/admin-lender-product-city-availability/:id - Delete lender product city availability
router.delete(
  "/:id",
  validationMiddleware(GetLenderProductCityAvailabilityByIdSchema, "params"),
  deleteLenderProductCityAvailability
);

export default router;