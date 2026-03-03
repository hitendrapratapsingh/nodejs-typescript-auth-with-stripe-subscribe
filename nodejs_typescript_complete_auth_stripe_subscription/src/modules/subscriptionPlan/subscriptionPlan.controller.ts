import { Response } from "express";
import { SubscriptionPlanService } from "./subscriptionPlan.service";
import {
  createPlanSchema,
  updatePlanSchema,
} from "./subscriptionPlan.validation";
import { successResponse } from "../../shared/utils/response";
import { AuthRequest } from "../../shared/middlewares/auth";

export class SubscriptionPlanController {
  static async create(req: AuthRequest, res: Response) {
    const { error } = createPlanSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    const plan = await SubscriptionPlanService.create(req.body);
    return successResponse(res, plan, "Plan created");
  }

  static async list(req: AuthRequest, res: Response) {
    const plans = await SubscriptionPlanService.list();
    return successResponse(res, plans, "Plans fetched");
  }

  static async get(req: AuthRequest, res: Response) {
    const plan = await SubscriptionPlanService.getById(Number(req.params.id));
    return successResponse(res, plan, "Plan fetched");
  }

  static async update(req: AuthRequest, res: Response) {
    const { error } = updatePlanSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    const plan = await SubscriptionPlanService.update(
      Number(req.params.id),
      req.body
    );

    return successResponse(res, plan, "Plan updated");
  }

  static async delete(req: AuthRequest, res: Response) {
    await SubscriptionPlanService.delete(Number(req.params.id));
    return successResponse(res, null, "Plan deleted");
  }
}