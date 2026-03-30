import { POSTMARK_TEMPLATE_NAMES } from "@/helpers/constants";
import { queueMailWithPostmarkTemplate } from "@/helpers/sendEmail";
import envs from "@/utils/envConfig";

export const SendEmailForDownloadGuideService = async (
    SendMailData: {
        email: string;
        fileUrl: string;
    },
    transaction: any
) => {
    try {
        console.log(`[${new Date().toISOString()}] 📤 Queueing email to: ${SendMailData.email}`);
        await queueMailWithPostmarkTemplate(
            SendMailData.email,
            POSTMARK_TEMPLATE_NAMES.DOWNLOAD_GUIDE, // Postmark template alias
            {
                logoUrl: envs.LOGO_URL,
                fileUrl: SendMailData.fileUrl,
                year: new Date().getFullYear().toString(),
            }
        );
         return { success: true };
    } catch (error) {

    }
}
