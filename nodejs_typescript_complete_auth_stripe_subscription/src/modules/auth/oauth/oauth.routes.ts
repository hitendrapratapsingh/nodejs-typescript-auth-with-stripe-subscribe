import { Router } from "express";
import passport from "passport";
import "./google.strategy";
import "./apple.strategy";
import { generateAccessToken, generateRefreshToken } from "../../../shared/utils/jwt";
import { Token } from "../../../database/models/Token";
import { Session } from "../../../database/models/Session";
import { AuditService } from "../../audit/audit.service";

const router = Router();

/**
 * ==========================
 * GOOGLE LOGIN
 * ==========================
 */
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/",
  }),
  async (req: any, res, next) => {
    try {
      const user = req.user;

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      // Save refresh token
      await Token.create({
        token: refreshToken,
        userId: user.id,
        type: "refresh",
        expiresAt,
      });

      // Save session
      await Session.create({
        userId: user.id,
        refreshToken,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"] || "unknown",
        device: "web",
        expiresAt,
      });

      // Audit log
      await AuditService.log({
        userId: user.id,
        action: "GOOGLE_LOGIN_SUCCESS",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      return res.json({ accessToken, refreshToken, user });

    } catch (error) {
      next(error);
    }
  }
);

/**
 * ==========================
 * APPLE LOGIN
 * ==========================
 */
router.get(
  "/apple",
  passport.authenticate("apple", {
    scope: ["name", "email"],
    session: false,
  })
);

router.post(
  "/apple/callback",
  passport.authenticate("apple", {
    session: false,
  }),
  async (req: any, res, next) => {
    try {
      const user = req.user;

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await Token.create({
        token: refreshToken,
        userId: user.id,
        type: "refresh",
        expiresAt,
      });

      await Session.create({
        userId: user.id,
        refreshToken,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"] || "unknown",
        device: "web",
        expiresAt,
      });

      await AuditService.log({
        userId: user.id,
        action: "APPLE_LOGIN_SUCCESS",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      return res.json({ accessToken, refreshToken, user });

    } catch (error) {
      next(error);
    }
  }
);

export default router;