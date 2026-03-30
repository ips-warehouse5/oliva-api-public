import { NextFunction, Request, Response } from "express";
import passport from "passport";
import generalResponse from "../helpers/generalResponse";
import { RequestUserType } from "@/types/users";

export const adminAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  passport.authenticate(
    "jwt",
    { session: false },
    async (err: any, user: RequestUserType | undefined, info: any) => {
      try {
        if (err) {
          return next(err);
        }

        if (!user) {
          return generalResponse(res, null, "session expired", "error", 401);
        }


        console.log("user details", user);

        //Below commented lines are not required as there is no roles defined for register and login
        // if (user.is_suspended === true) {
        //   return generalResponse(
        //     res,
        //     null,
        //     "Your account is suspended. Please contact to support.",
        //     "error",
        //     401
        //   );
        // }

        // // Check user status
        // if (user.is_active === false) {
        //   return generalResponse(
        //     res,
        //     null,
        //     "Your account is not active. Please verify your account.",
        //     "error",
        //     403
        //   );
        // }

        // // Check role status
        // if (!user.roles || user.roles?.[0]?.is_active !== true) {
        //   return generalResponse(
        //     res,
        //     null,
        //     "Your role is not active. Please contact administrator.",
        //     "error",
        //     403
        //   );
        // }

        // if (user.roles?.[0]?.is_active !== true) {
        //   return generalResponse(
        //     res,
        //     null,
        //     "Your role access has been revoked. Please contact administrator.",
        //     "error",
        //     403
        //   );
        // }

        // Update user object with fresh role data
        req.user = user;
        return next();
      } catch (error) {
        console.error("Auth middleware error:", error);

        return generalResponse(
          res,
          null,
          "Authentication failed",
          "error",
          500
        );
      }
    }
  )(req, res, next);
};

export const optionalAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  passport.authenticate(
    "jwt",
    { session: false },
    async (err: any, user: RequestUserType | undefined, info: any) => {
      try {
        if (err) {
          return next(err);
        }

        // For optional auth, we continue even if user is not authenticated
        if (user) {
          // User is authenticated, attach to request
          req.user = user;
        }
        // If no user, continue without authentication (user will be undefined)

        return next();
      } catch (error) {
        console.error("Optional auth middleware error:", error);
        // For optional auth, we continue even on error
        return next();
      }
    }
  )(req, res, next);
};
