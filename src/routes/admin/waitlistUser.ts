import { Router } from "express";
import { getAllUsers, updateUserAccessStatus, deleteUser, getUserDataWithProfile, waitlistUsersCount, updateUserIsOnboard } from "../../controllers/admin/waitlistUserController";
import { authMiddleware } from "../../middlewares/auth";
import validationMiddleware from "@/middlewares/validations";
import { UpdateUserAccessStatus, DeleteUserSchema, UserParamsSchema, UpdateUserIsOnboard } from "@/helpers/validationSchema/admin/waitListUsers";

const router = Router();

// GET /api/admin/waitlist-users - Get all users (excluding admins) with pagination, search, and filters
router.get("/", authMiddleware, getAllUsers);

// GET /api/admin/waitlist-users/:userId - Get user data with profile
router.get(
    "/:userId",
    authMiddleware,
    validationMiddleware(UserParamsSchema, "params"),
    getUserDataWithProfile
);

// PUT /api/admin/waitlist-users/:userId - Update user access status
router.put(
    "/:userId",
    authMiddleware,
    validationMiddleware(UserParamsSchema, "params"),
    validationMiddleware(UpdateUserAccessStatus),
    updateUserAccessStatus
);

router.put(
    "/:userId/onboard",
    authMiddleware,
    validationMiddleware(UserParamsSchema, "params"),
    validationMiddleware(UpdateUserIsOnboard),
    updateUserIsOnboard
);

// DELETE /api/admin/waitlist-users/:userId - Soft delete user
router.delete(
    "/:userId",
    authMiddleware,
    validationMiddleware(UserParamsSchema, "params"),
    validationMiddleware(DeleteUserSchema),
    deleteUser
);

router.get(
    "/count/all",
    authMiddleware,
    waitlistUsersCount
)
export default router;