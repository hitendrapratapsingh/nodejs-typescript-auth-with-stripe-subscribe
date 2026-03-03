import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { errorResponse } from "../utils/response";
import jwt from "jsonwebtoken";
import { ValidationError } from "sequelize";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = err.statusCode || err.status || 500;

  /* ======================================================
     LOG ERROR (Clean Structured Log)
  ====================================================== */
  console.error("🔥 ERROR:", {
    route: req.originalUrl,
    method: req.method,
    message: err.message,
    status: statusCode,
    timestamp: new Date().toISOString(),
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });

  /* ======================================================
     ZOD VALIDATION ERROR
  ====================================================== */
  if (err instanceof ZodError) {
    return errorResponse(res, "Validation failed", 400, err.errors);
  }

  /* ======================================================
     CUSTOM APP ERROR
  ====================================================== */
  if (err instanceof AppError) {
    return errorResponse(res, err.message, err.statusCode);
  }

  /* ======================================================
     JWT ERROR
  ====================================================== */
  if (err instanceof jwt.JsonWebTokenError) {
    return errorResponse(res, "Invalid token", 401);
  }

  if (err instanceof jwt.TokenExpiredError) {
    return errorResponse(res, "Token expired", 401);
  }

  /* ======================================================
     SEQUELIZE VALIDATION ERROR
  ====================================================== */
  if (err instanceof ValidationError) {
    return errorResponse(res, "Database validation failed", 400, err.errors);
  }

  /* ======================================================
     RATE LIMIT
  ====================================================== */
  if (statusCode === 429) {
    return errorResponse(
      res,
      "Too many requests. Please try again later.",
      429
    );
  }

  /* ======================================================
     CORS ERROR
  ====================================================== */
  if (err.message?.includes("CORS")) {
    return errorResponse(res, "CORS policy violation", 403);
  }

  // Invalid JSON
  if (err instanceof SyntaxError && "body" in err) {
    return errorResponse(res, "Invalid JSON format", 400);
  }

  /* ======================================================
     DEFAULT FALLBACK
  ====================================================== */
  return errorResponse(res, "Internal Server Error", 500);
};