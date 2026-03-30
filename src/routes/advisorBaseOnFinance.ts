import express, { Router } from "express";
import {
  getAssignedAdvisorController,
  getAllAdvisorsController,
  getAdvisorController,
} from "../controllers/advisorBaseOnFinanceController";
import { authMiddleware } from "@/middlewares/auth";

const router: Router = express.Router();

/**
 * @route   GET /api/advisors/assign
 * @desc    Get advisor by financing type or default
 * @query   financing_type_id (optional)
 * @example GET /api/advisors/assign?financing_type_id=123e4567-e89b-12d3-a456-426614174000
 * @example GET /api/advisors/assign (returns default advisor)
 */
router.get("/assign", getAssignedAdvisorController);

/**
 * @route   GET /api/advisors
 * @desc    Get all advisors with financing types
 * @access  Private/Admin
 */
router.get("/", authMiddleware, getAllAdvisorsController);

/**
 * @route   GET /api/advisors/:id
 * @desc    Get advisor by ID
 * @access  Private
 */
router.get("/:id", authMiddleware, getAdvisorController);

export default router;