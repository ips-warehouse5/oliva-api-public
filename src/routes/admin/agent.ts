import { Router } from "express";
import { createAgentController, updateAgentController, getAllAgentsController, getAgentByIdController, deleteAgentController } from "../../controllers/admin/agentController";
import { adminAuthMiddleware } from "../../middlewares/adminAuth";
import validationMiddleware from "@/middlewares/validations";
import { RegisterAgentSchema, UpdateAgentIdParamSchema } from "@/helpers/validationSchema/admin/agent";
import { multerInterceptorConfigProfilePicture, IMAGE_TYPES } from "@/utils/multerConfig";
const router = Router();

router.get("/", adminAuthMiddleware, getAllAgentsController);

router.post(
    "/create",
    adminAuthMiddleware,
    multerInterceptorConfigProfilePicture(IMAGE_TYPES, 1),
    validationMiddleware(RegisterAgentSchema),
    createAgentController
);

router.put(
    "/:agentId",
    adminAuthMiddleware,
    multerInterceptorConfigProfilePicture(IMAGE_TYPES, 1),
    validationMiddleware(UpdateAgentIdParamSchema, "params"),
    validationMiddleware(RegisterAgentSchema),
    updateAgentController
);


router.get(
    "/:agentId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAgentIdParamSchema, "params"),
    getAgentByIdController
);

router.delete(
    "/:agentId",
    adminAuthMiddleware,
    validationMiddleware(UpdateAgentIdParamSchema, "params"),
    deleteAgentController
);


export default router;