import { Transaction } from "sequelize";
import { queueMailWithPostmarkTemplate } from "@/helpers/sendEmail";
import { POSTMARK_TEMPLATE_NAMES } from "@/helpers/constants";
import envs from "@/utils/envConfig";

/**
 * Send contact us email to hello@joinoliva.com
 */
export const sendContactUsEmail = async (
  email: string,
  question: string,
  transaction: Transaction
) => {
  try {
    // Send email to hello@joinoliva.com using Postmark template directly
    await queueMailWithPostmarkTemplate(
      envs.MAIL_FROM,
      POSTMARK_TEMPLATE_NAMES.CONTACT_US, // Postmark template alias
      {
        logoUrl: envs.LOGO_URL,
        email: email,
        message: question,
        year: new Date().getFullYear().toString(),
      }
    );

    return {
      success: true,
      message: "Contact message sent successfully",
    };
  } catch (error: any) {
    console.error("Error in sendContactUsEmail:", error);
    throw {
      statusCode: 500,
      message: "Failed to send contact message",
    };
  }
};
