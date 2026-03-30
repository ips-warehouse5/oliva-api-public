import generalResponse from "@/helpers/generalResponse";
import { findAllLanguage } from "@/repositories/LanguageRepository";
import { Request, Response } from "express";

export const getAvailableLanguages = async (req: Request, res: Response) => {
  try {
    const languages = await findAllLanguage({
      where: {
        is_active: true,
      },
      attributes: { exclude: ["created_at", "updated_at", "deleted_at"] },
      raw: true, // return plain objects
    });

    const message =
      languages.length > 0
        ? "Available languages retrieved successfully"
        : "No active languages configured";
    return generalResponse(res, languages, message, "success", 200);
  } catch (error: any) {
    console.error("Error in getAvailableLanguages controller:", error);

    const statusCode = error.statusCode || 500;
    const message = error.message || "Failed to retrieve available languages";

    return generalResponse(res, null, message, "error", statusCode);
  }
};
