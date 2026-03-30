import express, { Router } from "express";
import {
  createCountry,
  getAllCountries,
  getCountryById,
  updateCountry,
  deleteCountry,
  getCountriesByFinancingType,
} from "../controllers/countryController";

const router: Router = express.Router();

// Admin can Create a new country
router.post("/", createCountry);

// Get all country which are active with pagination
router.get("/", getAllCountries);

// Get countries by financing type
router.get("/by-financing-type", getCountriesByFinancingType);

// Get Country Details by ID
router.get("/:id", getCountryById);

// Admin can update a country status or details
router.put("/:id", updateCountry);

// Admin can delete a country
router.delete("/:id", deleteCountry);

export default router;
