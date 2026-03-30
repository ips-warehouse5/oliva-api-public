import express, { Router } from "express";
import { ContactUsSchema } from "@/helpers/validationSchema/contact";
import { contactUsController } from "@/controllers/contactController";
import validationMiddleware from "@/middlewares/validations";

const router: Router = express.Router();

/**
 * endpoint:
 *   name: /contact-us
 *   description: Send a contact us message to hello@joinoliva.com
 */
router.post(
  "/",
  validationMiddleware(ContactUsSchema),
  contactUsController
);

export default router;
