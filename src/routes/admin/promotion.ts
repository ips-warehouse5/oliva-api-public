import { Router } from "express";
import { createPromotionController, getPromotionListController, updatePromotionDetailsController, getPromotionByIdController, deletePromotionController } from "../../controllers/admin/promotionController";
import { adminAuthMiddleware } from "../../middlewares/adminAuth";
import validationMiddleware from "@/middlewares/validations";
import { RegisterPromotionSchema, UpdatePromotionIdParamSchema, GetAllPromotionSchema } from "@/helpers/validationSchema/admin/promotion";
const router = Router();

router.get("/", adminAuthMiddleware,
    validationMiddleware(GetAllPromotionSchema, "query"),
    getPromotionListController
);


router.post(
    "/create",
    adminAuthMiddleware,
    validationMiddleware(RegisterPromotionSchema),
    createPromotionController
);

router.put(
    "/:promotionId",
    adminAuthMiddleware,
    validationMiddleware(UpdatePromotionIdParamSchema, "params"),
    validationMiddleware(RegisterPromotionSchema),
    updatePromotionDetailsController
);


router.get(
    "/:promotionId",
    adminAuthMiddleware,
    validationMiddleware(UpdatePromotionIdParamSchema, "params"),
    getPromotionByIdController
);

router.delete(
    "/:promotionId",
    adminAuthMiddleware,
    validationMiddleware(UpdatePromotionIdParamSchema, "params"),
    deletePromotionController
);


export default router;