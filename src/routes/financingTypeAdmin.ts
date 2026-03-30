import express, { Router } from "express";
import {
  createFinancingType,
  getAllFinancingTypes,
  getFinancingTypeById,
  getFinancingTypeBySlug,
  updateFinancingType,
  deleteFinancingType,
} from "../controllers/financingTypeAdminController";

const router: Router = express.Router();

// Get All Financing Types with pagination and filtering
router.get("/", getAllFinancingTypes);

// Get Financing Type By Slug
router.get("/slug/:slug", getFinancingTypeBySlug);

// Get Financing Type By ID
router.get("/:id", getFinancingTypeById);

// Admin can Create a new Financing Type
router.post("/", createFinancingType);

// Admin can update a Financing Type
router.put("/:id", updateFinancingType);

// Admin can delete a Financing Type
router.delete("/:id", deleteFinancingType);

export default router;
