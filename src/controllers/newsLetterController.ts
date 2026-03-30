import { Request, Response } from "express";
import generalResponse from "../helpers/generalResponse";
import { subscribeEmailToNewsletterService } from "@/services/newsLetterService";


// export const subscribeToNewsletter = async (req: Request, res: Response) => {
//     try {
//         const { email } = req.body;

//         if (!email || typeof email !== "string") {
//             return generalResponse(
//                 res,
//                 null,
//                 "Valid email address is required",
//                 "error",
//                 400
//             );
//         }

//         const result = await subscribeEmailToNewsletterService({ email: email.toLowerCase().trim() });

//         return generalResponse(
//             res,
//             result,
//             "Successfully subscribed to newsletter",
//             "success",
//             200
//         );
//     } catch (error: any) {
//         console.error("Error subscribing to newsletter:", error);
//         if (error.response?.status === 400) {
//             const mailchimpError = error.response?.data;

//             // Member already exists
//             if (mailchimpError?.title === "Member Exists") {
//                 return generalResponse(
//                     res,
//                     null,
//                     "This email is already subscribed to our newsletter",
//                     "error",
//                     409
//                 );
//             }

//             // Invalid email or other validation errors
//             return generalResponse(
//                 res,
//                 null,
//                 mailchimpError?.detail || "Invalid email address",
//                 "error",
//                 400
//             );
//         }

//         // Handle authentication errors
//         if (error.response?.status === 401) {
//             console.error("Mailchimp authentication failed");
//             return generalResponse(
//                 res,
//                 null,
//                 "Newsletter service unavailable. Please try again later.",
//                 "error",
//                 503
//             );
//         }

//         // Generic error handling
//         const status = error?.status ?? 500;
//         const message = error?.message || "Failed to subscribe to newsletter. Please try again.";

//         return generalResponse(
//             res,
//             null,
//             message,
//             "error",
//             status >= 400 && status < 600 ? status : 500
//         );
//     }
// }

export const subscribeToNewsletter = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== "string") {
            return generalResponse(
                res,
                null,
                "Valid email address is required",
                "error",
                400
            );
        }

        const result = await subscribeEmailToNewsletterService({
            email: email.toLowerCase().trim()
        });

        return generalResponse(
            res,
            result,
            "Successfully subscribed to newsletter",
            "success",
            200
        );

    } catch (error: any) {
        console.error("Error subscribing to newsletter:", error);

        // Sender.net: if email already exists → 409
        if (error.response?.status === 409) {
            return generalResponse(
                res,
                null,
                "This email is already subscribed to our newsletter",
                "error",
                409
            );
        }

        // Invalid request
        if (error.response?.status === 400) {
            return generalResponse(
                res,
                null,
                error.response?.data?.message || "Invalid email address",
                "error",
                400
            );
        }

        // Auth errors
        if (error.response?.status === 401) {
            return generalResponse(
                res,
                null,
                "Newsletter service unavailable. Please try again later.",
                "error",
                503
            );
        }

        return generalResponse(
            res,
            null,
            "Failed to subscribe to newsletter. Please try again.",
            "error",
            500
        );
    }
};
