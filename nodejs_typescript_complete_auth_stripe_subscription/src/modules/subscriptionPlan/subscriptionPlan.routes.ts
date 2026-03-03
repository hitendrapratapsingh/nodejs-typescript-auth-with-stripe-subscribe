import { Router } from "express";
import { SubscriptionPlanController } from "./subscriptionPlan.controller";
import { authMiddleware } from "../../shared/middlewares/auth";
import { asyncHandler } from "../../shared/utils/asyncHandler";

const router = Router();

// Optional: restrict to admin only
router.use(authMiddleware);

router.post("/", asyncHandler(SubscriptionPlanController.create));
router.get("/", asyncHandler(SubscriptionPlanController.list));
router.get("/:id", asyncHandler(SubscriptionPlanController.get));
router.put("/:id", asyncHandler(SubscriptionPlanController.update));
router.delete("/:id", asyncHandler(SubscriptionPlanController.delete));

export default router;