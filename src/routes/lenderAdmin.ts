import express, { Router } from "express";
import {
  createLender,
  getAllLenders,
  getLenderById,
  updateLender,
  deleteLender,
} from "../controllers/lenderAdminController";

const router: Router = express.Router();

// Admin can Create a new Lender
router.post("/", createLender);

// Admin can get all lenders
router.get("/", getAllLenders);

// Admin can get lender by ID
router.get("/:id", getLenderById);

// Admin can update a Lender
router.put("/:id", updateLender);

// Admin can delete a Lender
router.delete("/:id", deleteLender);

export default router;
