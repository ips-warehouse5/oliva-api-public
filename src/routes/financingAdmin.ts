import express, { Router } from "express";
import {
  createFinancingCategory,
  getAllFinancingCategories,
  getFinancingCategoryById,
  getFinancingCategoryBySlug,
  updateFinancingCategory,
  deleteFinancingCategory,
} from "../controllers/financingAdminController";
import {
  createFinancingType,
  getAllFinancingTypes,
  getFinancingTypeById,
  updateFinancingType,
  deleteFinancingType,
} from "../controllers/financingTypeAdminController";

const router: Router = express.Router();

// ===== Financing Categories Routes =====

// Get All Financing Categories with pagination
router.get("/", getAllFinancingCategories);

// Get Financing Category By Slug
router.get("/slug/:slug", getFinancingCategoryBySlug);

// Get Financing Category By ID
router.get("/:id", getFinancingCategoryById);

// Admin can Create a new Financing Category
router.post("/", createFinancingCategory);

// Admin can update a Financing Category
router.put("/:id", updateFinancingCategory);

// Admin can delete a Financing Category
router.delete("/:id", deleteFinancingCategory);

// ===== Nested Financing Types Routes (under category) =====

// Get all financing types for a specific category
router.get("/:categoryId/types", getAllFinancingTypes);

// Create a financing type under a specific category
router.post("/:categoryId/types", createFinancingType);

// Get a specific financing type under a category
router.get("/:categoryId/types/:id", getFinancingTypeById);

// Update a financing type under a category
router.put("/:categoryId/types/:id", updateFinancingType);

// Delete a financing type under a category
router.delete("/:categoryId/types/:id", deleteFinancingType);

export default router;
