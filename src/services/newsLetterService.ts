import axios, { AxiosError } from "axios";
import envs from "../utils/envConfig";
import { log } from "console";

// interface NewsletterSubscriptionData {
//     email: string;
// }

// interface MailchimpMemberResponse {
//     id: string;
//     email_address: string;
//     status: string;
//     timestamp_signup?: string;
// }


// export const subscribeEmailToNewsletterService = async (
//     data: NewsletterSubscriptionData
// ): Promise<MailchimpMemberResponse> => {
//     try {
//         // Validate required environment variables
//         if (!envs.MAILCHIMP_API_KEY) {
//             throw new Error("Mailchimp API key is not configured");
//         }

//         if (!envs.MAILCHIMP_AUDIENCE_ID) {
//             throw new Error("Mailchimp audience ID is not configured");
//         }

//         if (!envs.MAILCHIMP_SERVER_PREFIX) {
//             throw new Error("Mailchimp server prefix is not configured");
//         }

//         const url = `https://${envs.MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${envs.MAILCHIMP_AUDIENCE_ID}/members`;

//         const payload = {
//             email_address: data.email,
//             status: "subscribed",
//         };

//         const response = await axios.post<MailchimpMemberResponse>(url, payload, {
//             headers: {
//                 Authorization: `apikey ${envs.MAILCHIMP_API_KEY}`,
//                 "Content-Type": "application/json",
//             },
//         });

//         return response.data;
//     } catch (error) {
//         // Log the full error for debugging
//         if (axios.isAxiosError(error)) {
//             const axiosError = error as AxiosError<any>;
//             console.error("Mailchimp API Error:", {
//                 status: axiosError.response?.status,
//                 data: axiosError.response?.data,
//                 message: axiosError.message,
//             });
//         } else {
//             console.error("Newsletter service error:", error);
//         }

//         throw error;
//     }
// }  


interface NewsletterSubscriptionData {
    email: string;
}

interface SenderSubscriberResponse {
    id: string;
    email: string;
    status: string;
}

export const subscribeEmailToNewsletterService = async (
    data: NewsletterSubscriptionData
): Promise<SenderSubscriberResponse> => {
    try {
        if (!envs.SENDER_API_KEY) {
            throw new Error("Sender API key is not configured");
        }

        if (!envs.SENDER_LIST_ID) {
            throw new Error("Sender list ID is not configured");
        }

        const url = envs.SENDER_API_URL;

        const payload = {
            email: data.email,
            group_ids: [envs.SENDER_LIST_ID],
        };

        const response = await axios.post<SenderSubscriberResponse>(url, payload, {
            headers: {
                Authorization: `Bearer ${envs.SENDER_API_KEY}`,
                "Content-Type": "application/json",
            },
        });
        return response.data;

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Sender API Error:", {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message,
            });
        }

        throw error;
    }
};

