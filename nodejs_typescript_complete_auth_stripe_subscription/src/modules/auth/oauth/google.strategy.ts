import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { config } from "../../../config/env";
import { User } from "../../../database/models/User";
import { Role } from "../../../database/models/Role";
import { AuditService } from "../../audit/audit.service";

passport.use(
  new GoogleStrategy(
    {
      clientID: config.oauth.googleClientId,
      clientSecret: config.oauth.googleClientSecret,
      callbackURL: config.oauth.googleCallbackUrl,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        if (!email) {
          return done(new Error("Google email not found"), false);
        }

        let user = await User.findOne({ where: { email } });

        if (!user) {
          const userRole = await Role.findOne({ where: { name: "USER" } });

          user = await User.create({
            name: profile.displayName,
            email,
            password: null, // OAuth user
            roleId: userRole?.id,
          });

          await AuditService.log({
            userId: user.id,
            action: "GOOGLE_REGISTER",
          });
        }

        await AuditService.log({
          userId: user.id,
          action: "GOOGLE_LOGIN",
        });

        return done(null, user);
      } catch (error) {
        return done(error as any, false);
      }
    }
  )
);