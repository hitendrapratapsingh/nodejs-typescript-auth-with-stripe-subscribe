import { Router } from "express";
import { IotController } from "./iot.controller";
import { authMiddleware } from "../../shared/middlewares/auth";

const router = Router();

router.post(
  "/:deviceId/control",
  authMiddleware,
  IotController.controlDevice
);

export default router;