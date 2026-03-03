import { Request, Response, NextFunction } from "express";
import { IotService } from "./iot.service";

export class IotController {

  static async controlDevice(req: Request, res: Response, next: NextFunction) {
    try {
      const { deviceId } = req.params;
      const { power } = req.body;

      await IotService.publishToDevice(deviceId, { power });
      await IotService.updateDeviceShadow(deviceId, { power });

      res.json({ success: true });

    } catch (error) {
      next(error);
    }
  }

}