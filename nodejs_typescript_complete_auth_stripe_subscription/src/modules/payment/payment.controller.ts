import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { PaymentService } from "./payment.service";

const service = new PaymentService();

export const registerStripeCustomer = asyncHandler(
  async (req: any, res: Response) => {
    const customerId = await service.createCustomer(req.user);
    res.json({ customerId });
  }
);

export const createPayment = asyncHandler(
  async (req: any, res: Response) => {
    const session = await service.createPayment({
      ...req.body,
      userId: req.user?.sub,
    });

    res.json({ sessionId: session.id });
  }
);

export const createSubscription = asyncHandler(
  async (req: any, res: Response) => {
    const session = await service.createSubscription({
      ...req.body,
      userId: req.user?.sub,
    });

    res.json({ sessionId: session.id });
  }
);

export const cancelSubscription = asyncHandler(
  async (req: any, res: Response) => {
    const { subscriptionId } = req.params;
    await service.cancelSubscription(subscriptionId);
    res.json({ message: "Subscription cancelled" });
  }
);

export const createProduct = asyncHandler(
  async (req: any, res: Response) => {
    const product = await service.createStripeProduct(req.body);
    res.json(product);
  }
);

export const createPrice = asyncHandler(
  async (req: any, res: Response) => {
    const price = await service.createStripePrice(req.body);
    res.json(price);
  }
);

export const getProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const products = await service.getStripeProducts();
    res.json(products);
  }
);

export const getPrices = asyncHandler(
  async (req: Request, res: Response) => {
    const prices = await service.getStripePrices();
    res.json(prices);
  }
);

export const getPricesByProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const { productId } = req.params;
    const prices = await service.getStripePricesByProduct(productId);
    res.json(prices);
  }
);