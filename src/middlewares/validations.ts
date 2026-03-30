import { RequestHandler } from "express";
import Joi from "joi";
import generalResponse from "../helpers/generalResponse";

const validationMiddleware = (
  type: Joi.ObjectSchema,
  value: string | "body" | "query" | "params" = "body"
): RequestHandler => {
  return async (req, res, next) => {
    try {
      await type.validateAsync(req[value as "body" | "query" | "params"]);
      next();
    } catch (e) {
      const error = e;
      console.log(JSON.stringify(error));

      if (error instanceof Joi.ValidationError) {
        return generalResponse(
          res,
          null,
          error.details[0].message.replace(/"/g, ""),
          "error",
          400
        );
      }
      return generalResponse(res, null, "Something went wrong", "error", 400);
    }
  };
};

export default validationMiddleware;
