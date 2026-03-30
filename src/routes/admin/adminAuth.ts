import express, { Router } from "express";
import {
    LoginAdminSchema,
    RegisterAdminSchema
} from "../../helpers/validationSchema/admin/adminUser";
import {
    loginController,
    registerAdminController,
} from "@/controllers/admin/adminRegisterController";
import validationMiddleware from "@/middlewares/validations";

const router: Router = express.Router();

/**
 * endpoint:
 *   name: /register
 *   description: Register Admin with email address
 */

router.post(
  "/register",
  validationMiddleware(RegisterAdminSchema),
  registerAdminController   
);

/**
 * endpoint:
 *   name: /login
 *   description: User login via email
 */

router.post("/login", validationMiddleware(LoginAdminSchema), loginController);

export default router;