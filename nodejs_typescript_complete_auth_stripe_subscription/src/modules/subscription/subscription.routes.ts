import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth";
import { SubscriptionController } from "./subscription.controller";

const router = Router();

router.post("/", authMiddleware, SubscriptionController.create);
router.get("/me", authMiddleware, SubscriptionController.getMySubscription);
router.delete("/:id", authMiddleware, SubscriptionController.cancel);

export default router;