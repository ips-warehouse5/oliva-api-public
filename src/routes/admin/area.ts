import { Router } from "express";
import { createArea, updateAreaDetails, getAreaListController, getAreaByIdController, deleteAreaDetailsController } from "../../controllers/admin/areaController";
import { adminAuthMiddleware } from "../../middlewares/adminAuth";
import validationMiddleware from "@/middlewares/validations";
import { RegisterAreaSchema, UpdateAreaIdParamSchema, UpdateAreaSchema } from "@/helpers/validationSchema/admin/area";
const router = Router();

router.get("/", adminAuthMiddleware, getAreaListController);

router.post(
    "/create",
    adminAuthMiddleware,
    validationMiddleware(RegisterAreaSchema),
    createArea
);

router.put(
    "/:areaId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaIdParamSchema, "params"),
    validationMiddleware(UpdateAreaSchema),
    updateAreaDetails
);


router.get(
    "/:areaId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaIdParamSchema, "params"),
    getAreaByIdController
);

router.delete(
    "/:areaId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaIdParamSchema, "params"),
    deleteAreaDetailsController
);


export default router;