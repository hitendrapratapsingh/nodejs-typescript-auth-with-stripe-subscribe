import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { successResponse } from "../../shared/utils/response";

/* ================= REGISTER ================= */

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await AuthService.register({
      ...req.body,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    return successResponse(res, result, "User registered successfully");
  } catch (error) {
    next(error);
  }
};

/* ================= LOGIN ================= */

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await AuthService.login({
      ...req.body,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    return successResponse(res, result, "Login successful");
  } catch (error) {
    next(error);
  }
};