import { Router } from "express";
import { CaregiverController } from "./caregiver.controller";
import { authMiddleware } from "../../shared/middlewares/auth";
import { asyncHandler } from "../../shared/utils/asyncHandler";

const router = Router();

router.use(authMiddleware);

router.post("/", asyncHandler(CaregiverController.create));
router.get("/", asyncHandler(CaregiverController.list));
router.get("/:id", asyncHandler(CaregiverController.get));
router.put("/:id", asyncHandler(CaregiverController.update));
router.delete("/:id", asyncHandler(CaregiverController.delete));

export default router;