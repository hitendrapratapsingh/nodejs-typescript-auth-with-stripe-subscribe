import jwt from "jsonwebtoken";
import { config } from "../../config/env";

export const generateAccessToken = (user: any) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role, 
      type: "access",
    },
    config.jwt.accessSecret,
    {
      expiresIn: config.jwt.accessExpires,
      issuer: "central-alert-system",
      audience: "central-alert-users",
    }
  );
};
export const generateRefreshToken = (user: any) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      type: "refresh",
    },
    config.jwt.refreshSecret,
    {
      expiresIn: config.jwt.refreshExpires,
      issuer: "central-alert-system",
      audience: "central-alert-users",
    }
  );
};