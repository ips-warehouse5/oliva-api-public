import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import { generateAccessToken } from "@/services/jwtService";
import { assignDefaultCustomerRole } from "@/services/roleService";
import { loginAdmin, registerAdmin } from "@/services/admin/adminRegisterService";


export const registerAdminController = async (req: Request, res: Response) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { email, password } = req.body;

        const result = await registerAdmin(
            {
                email,
                password,
            },
            transaction
        );

        await assignDefaultCustomerRole(result.user.id, transaction);
        // Commit transaction after successful service call
        await transaction.commit();

        return generalResponse(
            res,
            {
                user_id: result.user.id,
                email: result.user.email,
            },
            "User registered successfully.",
            "success",
            201
        );
    } catch (error: any) {
        await transaction.rollback();
        console.error("Error in registerUser controller:", error);

        const statusCode = error.statusCode || 400;
        const message = error.message || "Registration failed";
        const code = error.code || "INTERNAL_SERVER_ERROR";
        return generalResponse(res, null, message, code, statusCode);
    }
};

export const loginController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const { email, password } = req.body;

        if (!email) {
            return generalResponse(res, null, "Email is not provided", "error", 400);
        }

        if (!password) {
            return generalResponse(res, null, "Password is not provided", "error", 400);
        }

        const result = await loginAdmin(
            {
                email,
                password
            },
            transaction
        );

        await transaction.commit();

        return generalResponse(
            res,
            {
                user: result.user,
                token: result.token
            },
            result.message,
            "success",
            200
        );

    } catch (error: any) {
        console.error("Error in Login Controller:", error);
        const statusCode = error.statusCode || 500;
        const message = error.message || "Login Error";
        const code = error.code || "INTERNAL_SERVER_ERROR";

        return generalResponse(res, null, message, code, statusCode);
    }
}
