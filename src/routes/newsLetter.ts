import express, { Router } from "express";
import { NewsletterSubscribeSchema } from "@/helpers/validationSchema/newsletter";
import { subscribeToNewsletter } from "@/controllers/newsLetterController";
import validationMiddleware from "@/middlewares/validations";

const router: Router = express.Router();

router.post(
    "/",
    validationMiddleware(NewsletterSubscribeSchema),
    subscribeToNewsletter
);

export default router;
