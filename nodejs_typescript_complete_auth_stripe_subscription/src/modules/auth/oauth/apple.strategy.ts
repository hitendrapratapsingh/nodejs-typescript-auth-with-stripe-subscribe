import passport from "passport";
import AppleStrategy from "passport-apple";
import { User } from "../../../database/models/User";

passport.use(
  new AppleStrategy(
    {
      clientID: process.env.APPLE_CLIENT_ID!,
      teamID: process.env.APPLE_TEAM_ID!,
      keyID: process.env.APPLE_KEY_ID!,
      privateKeyString: process.env.APPLE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
      callbackURL: process.env.APPLE_CALLBACK_URL!,
      passReqToCallback: false,
    },
    async (_accessToken, _refreshToken, idToken, profile, done) => {
      try {
        const email = idToken.email;

        let user = await User.findOne({ where: { email } });

        if (!user) {
          user = await User.create({
            name: profile?.name?.firstName || "Apple User",
            email,
            password: "oauth_apple",
          });
        }

        done(null, user);
      } catch (error) {
        done(error, undefined);
      }
    }
  )
);

export default passport;
