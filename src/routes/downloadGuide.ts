import { SendEmailForDownloadGuide } from "@/controllers/downloadGuideController";
import express, { Router } from "express";
const router: Router = express.Router();


router.post(
  "/sendPdfEmail",
  SendEmailForDownloadGuide
);

export default router;