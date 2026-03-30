import { Router } from "express";
import { updateNeighborhoodDetailsController } from "@/controllers/admin/neighborhoodController";
import {
  NeighborhoodIdParamSchema,
  UpdateNeighborhoodDetailsSchema,
} from "@/helpers/validationSchema/admin/neighborhood";

import { authMiddleware } from "@/middlewares/auth";
import validationMiddleware from "@/middlewares/validations";

const router = Router();

router.put(
  "/:id/details",
  authMiddleware,
  validationMiddleware(NeighborhoodIdParamSchema, "params"),
  validationMiddleware(UpdateNeighborhoodDetailsSchema),
  updateNeighborhoodDetailsController
);

export default router;
