import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import { SendEmailForDownloadGuideService } from "@/services/downloadGuideService";

export const SendEmailForDownloadGuide = async (req: Request, res: Response) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { email, fileUrl } = req.body;
        let result = await SendEmailForDownloadGuideService({ email, fileUrl }, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            {
                success: result.success,
            },
            "Email Sent successfully. Please check your email.",
            "success",
        );
    } catch (error: any) {
        await transaction.rollback();
        console.error("Error sending email:", error);

        const statusCode = error.statusCode || 400;
        const message = error.message || "Send email failed";
        const code = error.code || "INTERNAL_SERVER_ERROR";
        return generalResponse(res, null, message, code, statusCode);
    }
}
