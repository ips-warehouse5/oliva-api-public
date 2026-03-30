import { Router } from "express";
import { createDeveloper, updateDeveloper, getAllDevelopersController, getDeveloperByIdController, deleteDeveloperController } from "../../controllers/admin/developerController";
import { adminAuthMiddleware } from "../../middlewares/adminAuth";
import validationMiddleware from "@/middlewares/validations";
import { RegisterDeveloperSchema, UpdateDeveloperIdParamSchema, UpdateDeveloperSchema } from "@/helpers/validationSchema/admin/developer";
import { multerInterceptorConfigProfilePicture, IMAGE_TYPES } from "@/utils/multerConfig";
const router = Router();

router.get("/", adminAuthMiddleware, getAllDevelopersController);

router.post(
    "/create",
    adminAuthMiddleware,
    multerInterceptorConfigProfilePicture(IMAGE_TYPES, 1),
    validationMiddleware(RegisterDeveloperSchema),
    createDeveloper
);

router.put(
    "/:developerId",
    adminAuthMiddleware,
    multerInterceptorConfigProfilePicture(IMAGE_TYPES, 1),
    validationMiddleware(UpdateDeveloperIdParamSchema, "params"),
    validationMiddleware(UpdateDeveloperSchema),
    updateDeveloper
);


router.get(
    "/:developerId",
    adminAuthMiddleware,
    validationMiddleware(UpdateDeveloperIdParamSchema, "params"),
    getDeveloperByIdController
);

router.delete(
    "/:developerId",
    adminAuthMiddleware,
    validationMiddleware(UpdateDeveloperIdParamSchema, "params"),
    deleteDeveloperController
);


export default router;