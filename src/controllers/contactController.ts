import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import { sendContactUsEmail } from "../services/contactService";

/**
 * POST /api/v1/contact-us
 * Send contact us message to hello@joinoliva.com
 */
export const contactUsController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { email, question } = req.body;

    await sendContactUsEmail(email, question, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      null,
      "Your message has been sent successfully. We'll get back to you soon!",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in contactUsController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to send message";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
