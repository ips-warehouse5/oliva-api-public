import { getAvailableLanguages } from "../controllers/languagesController";
import express, { Router } from "express"; 

const router: Router = express.Router();

// Get available languages for multilingual support
router.get("/", getAvailableLanguages);

export default router;
