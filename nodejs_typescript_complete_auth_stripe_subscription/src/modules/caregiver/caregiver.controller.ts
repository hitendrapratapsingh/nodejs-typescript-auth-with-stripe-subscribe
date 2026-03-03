import { Response } from "express";
import { CaregiverService } from "./caregiver.service";
import {
  createCaregiverSchema,
  updateCaregiverSchema,
} from "./caregiver.validation";
import { AuthRequest } from "../../shared/middlewares/auth";
import { successResponse } from "../../shared/utils/response";

export class CaregiverController {
  static async create(req: AuthRequest, res: Response) {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const { error } = createCaregiverSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const caregiver = await CaregiverService.create(userId, req.body);

    return successResponse(res, caregiver, "Caregiver created successfully");
  }

  static async list(req: AuthRequest, res: Response) {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const caregivers = await CaregiverService.list(userId);

    return successResponse(res, caregivers, "Caregivers fetched");
  }

  static async get(req: AuthRequest, res: Response) {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const caregiver = await CaregiverService.getById(
      userId,
      req.params.id
    );

    return successResponse(res, caregiver, "Caregiver fetched");
  }

  static async update(req: AuthRequest, res: Response) {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const { error } = updateCaregiverSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const caregiver = await CaregiverService.update(
      userId,
      req.params.id,
      req.body
    );

    return successResponse(res, caregiver, "Caregiver updated successfully");
  }

  static async delete(req: AuthRequest, res: Response) {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    await CaregiverService.delete(userId, req.params.id);

    return successResponse(res, null, "Caregiver deleted successfully");
  }
}