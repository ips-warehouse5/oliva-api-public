import { Router } from "express";
import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import {
  CreateOrderSchema,
  GetOrderSchema,
} from "@/helpers/validationSchema/order";
import {
  createOrderHandler,
  getOrderHandler,
} from "@/controllers/orderController";

const router = Router();

/**
 * POST /orders
 * Create a new Order (Order K&C)
 */
router.post(
  "/",
  authMiddleware,
  validationMiddleware(CreateOrderSchema),
  createOrderHandler
);

/**
 * GET /orders/:id
 * Fetch single order by id
 */
router.get(
  "/:id",
  authMiddleware,
  validationMiddleware(GetOrderSchema, "params"),
  getOrderHandler
);

export default router;
