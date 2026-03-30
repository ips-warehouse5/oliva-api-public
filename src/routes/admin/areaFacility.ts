import { Router } from "express";
import { createAreaFacilityController, updateAreaFacilityController, getAllAreaFacilitiesController, getAreaFacilityByIdController, deleteAreaFacilityController } from "../../controllers/admin/areaFacilityController";
import { adminAuthMiddleware } from "../../middlewares/adminAuth";
import validationMiddleware from "@/middlewares/validations";
import { GetAllAreaFacilitySchema, RegisterAreaFacilitySchema, UpdateAreaFacilityIdParamSchema, UpdateAreaFacilitySchema } from "@/helpers/validationSchema/admin/areaFacility";
import { multerInterceptorConfigAreaFacilityPhoto, IMAGE_TYPES } from "@/utils/multerConfig";
const router = Router();

router.get("/", adminAuthMiddleware,
    validationMiddleware(GetAllAreaFacilitySchema, "query"),
    getAllAreaFacilitiesController
);

router.post(
    "/create",
    adminAuthMiddleware,
    multerInterceptorConfigAreaFacilityPhoto(IMAGE_TYPES, 1),
    validationMiddleware(RegisterAreaFacilitySchema),
    createAreaFacilityController
);

router.put(
    "/:areaFacilityId",
    adminAuthMiddleware,
    multerInterceptorConfigAreaFacilityPhoto(IMAGE_TYPES, 1),
    validationMiddleware(UpdateAreaFacilityIdParamSchema, "params"),
    validationMiddleware(UpdateAreaFacilitySchema),
    updateAreaFacilityController
);


router.get(
    "/:areaFacilityId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaFacilityIdParamSchema, "params"),
    getAreaFacilityByIdController
);

router.delete(
    "/:areaFacilityId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAreaFacilityIdParamSchema, "params"),
    deleteAreaFacilityController
);


export default router;