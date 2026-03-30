import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import generalResponse from "../helpers/generalResponse";
import { findOneLanguage } from "@/repositories/LanguageRepository";

declare global {
  namespace Express {
    interface Request {
      language?: {
        id?: number | string;
        code: string;
      };
    }
  }
}

const languageExtractionMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const code = (req.headers?.["locale"] ?? "en") as string;
    const languageFromDB = await findOneLanguage({
      where: { code: code, is_active: true, deleted_at: null },
    });
    req.language = {
      id: languageFromDB?.id,
      code: code,
    };

    next();
  } catch (e) {
    const error = e;
    if (error instanceof Joi.ValidationError) {
      return generalResponse(
        res,
        null,
        "Error while extraction of locale",
        "error",
        400
      );
    }
    return generalResponse(res, null, "Something went wrong", "error", 400);
  }
};

export default languageExtractionMiddleware;
