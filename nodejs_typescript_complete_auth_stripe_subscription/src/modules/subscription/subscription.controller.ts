import { Response } from "express";
import { AuthRequest } from "../../shared/middlewares/auth";
import { SubscriptionService } from "./subscription.service";

export class SubscriptionController {

  static async create(req: AuthRequest, res: Response) {
    const { planId, provider } = req.body;

    const result = await SubscriptionService.createSubscription({
      userId: req.user!.sub,
      planId,
      provider,
    });

    return res.status(200).json({
      success: true,
      message: "Subscription session created",
      data: result,
    });
  }

  static async getMySubscription(req: AuthRequest, res: Response) {
    const subscription = await SubscriptionService.getUserSubscription(
      req.user!.sub
    );

    return res.json({
      success: true,
      data: subscription,
    });
  }

  static async cancel(req: AuthRequest, res: Response) {
    await SubscriptionService.cancelSubscription(req.params.id);

    return res.json({
      success: true,
      message: "Subscription canceled",
    });
  }
}