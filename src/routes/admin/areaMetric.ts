import { Router } from "express";
import { createAreaMetricController, getAreaMetricListController, updateAreaMetricDetailsController, getAreaMetricByIdController, deleteAreaMetricController, getUnitTypeListController } from "../../controllers/admin/areaMetricController";
import { adminAuthMiddleware } from "../../middlewares/adminAuth";
import validationMiddleware from "@/middlewares/validations";
import { RegisterAreaMetricSchema, UpdateAreaMetricIdParamSchema, UpdateAreaMetricSchema, GetAllAreaMetricSchema } from "@/helpers/validationSchema/admin/areaMetric";
const router = Router();

router.get(
    "/unit-types",
    adminAuthMiddleware,
    getUnitTypeListController
);
router.get("/", adminAuthMiddleware,
    validationMiddleware(GetAllAreaMetricSchema, "query"),
    getAreaMetricListController
);


router.post(
    "/create",
    adminAuthMiddleware,
    validationMiddleware(RegisterAreaMetricSchema),
    createAreaMetricController
);

router.put(
    "/:areaMetricId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaMetricIdParamSchema, "params"),
    validationMiddleware(UpdateAreaMetricSchema),
    updateAreaMetricDetailsController
);


router.get(
    "/:areaMetricId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaMetricIdParamSchema, "params"),
    getAreaMetricByIdController
);

router.delete(
    "/:areaMetricId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaMetricIdParamSchema, "params"),
    deleteAreaMetricController
);


export default router;