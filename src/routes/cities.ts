import express, { Router } from "express";
import {
  createCity,
  getAllCities,
  getCityById,
  updateCity,
  deleteCity,
  getCitiesByCountryId,
  getCitiesByFinancingType,
} from "@/controllers/cityController";

const router: Router = express.Router();

// Admin can Create a new city
router.post("/", createCity);

// Get all city which are active with pagination
router.get("/", getAllCities);

// Get cities by financing type (with optional country filter)
router.get("/by-financing-type", getCitiesByFinancingType);

// Get Cities by Country ID
router.get("/country/:country_id", getCitiesByCountryId);

// Get City Details by ID
router.get("/:id", getCityById);

// Admin can update a city status or details
router.put("/:id", updateCity);

// Admin can delete a city
router.delete("/:id", deleteCity);

export default router;
