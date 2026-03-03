import { Router } from "express";
import { register, login } from "./auth.controller";
import { AuthService } from "./auth.service";
import { authMiddleware, AuthRequest } from "../../shared/middlewares/auth";
import { successResponse } from "../../shared/utils/response";
import { asyncHandler } from "../../shared/utils/asyncHandler";

const router = Router();

/* AUTH */

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));

router.get("/verify-email", async (req, res, next) => {
  try {
    const { token } = req.query;
    const result = await AuthService.verifyEmail(String(token));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/* TOKEN */

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const result = await AuthService.refresh(req.body.refreshToken);
    return successResponse(res, result, "Token refreshed");
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    await AuthService.logout(req.body.refreshToken);
    return successResponse(res, null, "Logged out");
  })
);

router.post(
  "/logout-all",
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user?.sub;

    if (!userId) {
      throw new Error("Invalid token payload");
    }

    await AuthService.logoutAll(userId);
    return successResponse(res, null, "Logged out from all devices");
  })
);

/* USER */

router.get(
  "/me",
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user?.sub;

    if (!userId) {
      throw new Error("Invalid token payload");
    }

    const user = await AuthService.me(userId);
    return successResponse(res, user, "User fetched");
  })
);

/* PASSWORD */

router.post(
  "/password/forgot",
  asyncHandler(async (req, res) => {
    const token = await AuthService.forgotPassword(req.body.email);
    return successResponse(res, { resetToken: token }, "Reset token generated");
  })
);

router.post(
  "/password/reset",
  asyncHandler(async (req, res) => {
    await AuthService.resetPassword(req.body.token, req.body.password);
    return successResponse(res, null, "Password reset successful");
  })
);

export default router;