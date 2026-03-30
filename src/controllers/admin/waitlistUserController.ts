import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { updateUserIsOnboardService, getAllUsersService, getUserDataWithProfileService, getwaitlistUsersCountService, SoftdeleteUserService, updateUserAccessStatusService } from "../../services/admin/waitlistUserService";
import { deleteUserService } from "@/services/userService";
import { getPropertyCount } from "@/services/listingService";
import { db } from "@/models";

export const updateUserIsOnboard = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const { is_onboard } = req.body;

        let result = await updateUserIsOnboardService(userId, is_onboard);
        const propertyCount = await getPropertyCount();

        let data = {
            ...result.toJSON(),
            property_count: propertyCount
        }
        return generalResponse(
            res,
            data,
            "User is onboard updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updateUserIsOnboard controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating user is onboard",
            "error",
            error.statusCode || 500
        );
    }
};

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            access_status,
            sortBy = "created_at",
            sortOrder = "DESC"
        } = req.query;

        const pageNum = parseInt(page as string) || 1;
        const limitNum = parseInt(limit as string) || 10;
        const searchTerm = search as string;
        let accessStatusFilter = undefined;

        if (access_status !== undefined) {
            if (access_status === "true" || access_status === "1") {
                accessStatusFilter = true;
            } else if (access_status === "false" || access_status === "0") {
                accessStatusFilter = false;
            }
        }

        const result = await getAllUsersService({
            page: pageNum,
            limit: limitNum,
            search: searchTerm,
            access_status: accessStatusFilter,
            sortBy: sortBy as string,
            sortOrder: sortOrder as string
        });

        return generalResponse(
            res,
            result,
            "Users retrieved successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in getAllUsers controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching users",
            "error",
            error.statusCode || 500
        );
    }
};

export const updateUserAccessStatus = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const { access_status } = req.body;

        const result = await updateUserAccessStatusService(userId, access_status);

        return generalResponse(
            res,
            result,
            "User access status updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updateUserAccessStatus controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating user access status",
            "error",
            error.statusCode || 500
        );
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { userId } = req.params;
        const { status } = req.body;

        const result = await SoftdeleteUserService(userId, status, transaction);
        await transaction.commit();

        return generalResponse(
            res,
            result,
            "User blocked successfully",
            "success",
            200
        );
    } catch (error: any) {
        await transaction.rollback();
        console.error("Error in DeleteUser controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the user",
            "error",
            error.statusCode || 500
        );
    }
};

export const getUserDataWithProfile = async (req: Request, res: Response) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { userId } = req.params;

        const result = await getUserDataWithProfileService(userId, transaction);
        await transaction.commit();

        return generalResponse(
            res,
            result,
            "User data with profile retrieved successfully",
            "success",
            200
        );
    } catch (error: any) {
        await transaction.rollback();
        console.error("Error in getUserDataWithProfile controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching user data with profile",
            "error",
            error.statusCode || 500
        );
    }
}

export const waitlistUsersCount = async (req: Request, res: Response) => {
    const transaction = await db.sequelize.transaction();
    try {
        const result = await getwaitlistUsersCountService(transaction);
        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Waitlist users count retrieved successfully",
            "success",
            200
        );
    } catch (error) {
        await transaction.rollback();
        console.error("Error in getUserDataWithProfile controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching user data with profile",
            "error",
            error.statusCode || 500
        );
    }
}