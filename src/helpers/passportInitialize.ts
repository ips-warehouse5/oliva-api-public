import passport from "passport";
import { IJwtPayload } from "../types/authentication";
import envs from "../utils/envConfig";
import { getUserByIDService } from "../services/userService";
import { validateBlacklistToken } from "@/services/jwtService";

const JWTstrategy = require("passport-jwt").Strategy;
const ExtractJWT = require("passport-jwt").ExtractJwt;

export const initializePassport = () => {
  const opts = {
    jwtFromRequest: ExtractJWT.fromAuthHeaderWithScheme("Bearer"),
    secretOrKey: envs.JWT_SECRET,
    passReqToCallback: true,
  };

  passport.use(
    "jwt",
    new JWTstrategy(
      opts,
      async (req: any, jwt_payload: IJwtPayload, done: any) => {
        try {
          const token = req.headers.authorization?.split(" ")[1];
          const blackListToken = await validateBlacklistToken(token);
          console.log("blackListToken", blackListToken.tokenBlacklist);
          if (blackListToken.tokenBlacklist) {
            done(null, false);
          }
          if (jwt_payload.id === "admin_user") {
            const user = {
              id: jwt_payload.id,
              email: jwt_payload.email,
            };
            done(null, user);
          } else {
            const user = await getUserByIDService({
              id: jwt_payload.id,
            });
            if (user) {
              done(null, user);
            } else {
              done(null, false);
            }
          }
        } catch (err) {
          done(err);
        }
      }
    )
  );

  return passport;
};
