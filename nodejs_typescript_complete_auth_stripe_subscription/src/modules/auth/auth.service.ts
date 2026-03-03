import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";

import { User } from "../../database/models/User";
import { Token } from "../../database/models/Token";
import { Session } from "../../database/models/Session";

import { generateAccessToken, generateRefreshToken } from "../../shared/utils/jwt";
import { config } from "../../config/env";
import { AppError } from "../../shared/utils/AppError";
import { AuditService } from "../audit/audit.service";

import { v4 as uuidv4 } from "uuid";
import { EmailService } from "../email/email.service";


const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

const getRefreshExpiryDate = () => {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
};

export class AuthService {

  /* ================= REGISTER ================= */
  static async register(data: any) {
    const existing = await User.findOne({ where: { email: data.email } });

    if (existing) {
      throw new AppError("User already exists", 409);
    }


    const hash = await bcrypt.hash(data.password, 12);

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: hash,
      roleId: 2,
      isEmailVerified: false,
    });

    /* ================= EMAIL VERIFICATION TOKEN ================= */

    const rawToken = uuidv4();
    const hashed = hashToken(rawToken);

    await Token.create({
      userId: user.id,
      token: hashed,
      type: "EMAIL_VERIFY",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const verificationUrl = `${config.baseUrl}/api/v1/auth/verify-email?token=${rawToken}`;

    await EmailService.sendVerificationEmail(user.email, {
      name: user.name,
      verificationUrl,
    });

    /* ================= AUTO LOGIN TOKENS ================= */

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const hashedRefresh = hashToken(refreshToken);
    const expiresAt = getRefreshExpiryDate();

    await Token.create({
      userId: user.id,
      token: hashedRefresh,
      type: "refresh",
      expiresAt,
    });

    await Session.create({
      userId: user.id,
      refreshToken: hashedRefresh,
      ipAddress: data.ip || "unknown",
      userAgent: data.userAgent || "unknown",
      device: "web",
      expiresAt,
    });

    await AuditService.log({
      userId: user.id,
      action: "REGISTER_SUCCESS",
      ipAddress: data.ip || "unknown",
      userAgent: data.userAgent || "unknown",
    });

    const { password, ...safeUser } = user.toJSON();

    return {
      accessToken,
      refreshToken,
      user: safeUser,
    };
  }


//Email Verification
  static async verifyEmail(rawToken: string) {
    if (!rawToken) {
      throw new AppError("Verification token is required", 400);
    }

    const hashed = hashToken(rawToken);

    const storedToken = await Token.findOne({
      where: {
        token: hashed,
        type: "EMAIL_VERIFY",
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    // If token not found or expired
    if (!storedToken) {
      // Check if user already verified (optional improvement)
      const possibleUser = await User.findOne({
        where: { isEmailVerified: true },
      });

      // Don't leak token validity details
      return {
        success: true,
        message: "Email already verified or link expired",
      };

    }

    const user = await User.findByPk(storedToken.userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // If already verified
    if (user.isEmailVerified) {
      return { message: "Email already verified" };
    }

    user.isEmailVerified = true;
    await user.save();

    await storedToken.destroy();

    await EmailService.sendWelcomeEmail(user.email, user.name);

    await AuditService.log({
      userId: user.id,
      action: "EMAIL_VERIFIED",
      ipAddress: "unknown",
      userAgent: "unknown",
    });

    return { message: "Email verified successfully" };
  }

  /* ================= LOGIN ================= */
  static async login(data: any) {
    const user = await User.scope("withPassword").findOne({
      where: { email: data.email },
    });

    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new AppError("Account locked. Try later.", 423);
    }

    const isMatch = await bcrypt.compare(data.password, user.password);

    if (!isMatch) {
      await user.increment("loginAttempts");
      await user.reload();

      if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
        await user.update({
          lockUntil: new Date(Date.now() + LOCK_TIME),
          loginAttempts: 0,
        });
      }

      throw new AppError("Invalid credentials", 401);
    }

    await user.update({ loginAttempts: 0, lockUntil: null });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const hashedRefresh = hashToken(refreshToken);
    const expiresAt = getRefreshExpiryDate();

    await Token.create({
      userId: user.id,
      token: hashedRefresh,
      type: "refresh",
      expiresAt,
    });

    await Session.create({
      userId: user.id,
      refreshToken: hashedRefresh,
      ipAddress: data.ip || "unknown",
      userAgent: data.userAgent || "unknown",
      device: "web",
      expiresAt,
    });

    await AuditService.log({
      userId: user.id,
      action: "LOGIN_SUCCESS",
      ipAddress: data.ip || "unknown",
    });

    const { password, ...safeUser } = user.toJSON();

    return { accessToken, refreshToken, user: safeUser };
  }

  /* ================= REFRESH ================= */
  static async refresh(oldToken: string) {
    if (!oldToken) {
      throw new AppError("Refresh token required", 400);
    }

    let decoded: any;

    try {
      decoded = jwt.verify(oldToken, config.jwt.refreshSecret, {
        issuer: "central-alert-system",
        audience: "central-alert-users",
      });
    } catch {
      throw new AppError("Invalid refresh token", 401);
    }

    if (decoded.type !== "refresh") {
      throw new AppError("Invalid token type", 401);
    }

    const hashedOld = hashToken(oldToken);

    const stored = await Token.findOne({
      where: {
        token: hashedOld,
        type: "refresh",
        revoked: false,
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!stored) {
      throw new AppError("Invalid refresh token", 401);
    }

    const user = await User.findByPk(decoded.sub);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    await stored.update({ revoked: true });

    const newAccess = generateAccessToken(user);
    const newRefresh = generateRefreshToken(user);
    const hashedNew = hashToken(newRefresh);
    const expiresAt = getRefreshExpiryDate();

    await Token.create({
      userId: user.id,
      token: hashedNew,
      type: "refresh",
      expiresAt,
    });

    await Session.update(
      { refreshToken: hashedNew },
      { where: { userId: user.id, refreshToken: hashedOld } }
    );

    return {
      accessToken: newAccess,
      refreshToken: newRefresh,
    };
  }

  /* ================= LOGOUT ================= */
  static async logout(refreshToken: string) {
    if (!refreshToken) {
      throw new AppError("Refresh token required", 400);
    }

    const hashed = hashToken(refreshToken);

    const stored = await Token.findOne({
      where: {
        token: hashed,
        type: "refresh",
        revoked: false,
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!stored) {
      throw new AppError("Invalid refresh token", 400);
    }

    await stored.update({ revoked: true });
  }

  /* ================= LOGOUT ALL ================= */
  static async logoutAll(userId: number) {
    await Token.update(
      { revoked: true },
      { where: { userId, type: "refresh" } }
    );
  }

  /* ================= FORGOT PASSWORD ================= */
  static async forgotPassword(email: string) {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      // Prevent user enumeration
      return;
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedReset = hashToken(resetToken);

    await Token.create({
      userId: user.id,
      token: hashedReset,
      type: "password_reset",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    return resetToken;
  }

  /* ================= RESET PASSWORD ================= */
  static async resetPassword(token: string, newPassword: string) {
    const hashed = hashToken(token);

    const stored = await Token.findOne({
      where: {
        token: hashed,
        type: "password_reset",
        revoked: false,
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!stored) {
      throw new AppError("Invalid or expired token", 400);
    }

    const user = await User.findByPk(stored.userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await user.update({ password: newHash });
    await stored.update({ revoked: true });
  }

  /* ================= ME ================= */
  static async me(userId: number) {
    if (!userId) {
      throw new AppError("Invalid token payload", 401);
    }

    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const { password, ...safeUser } = user.toJSON();
    return safeUser;
  }
}
