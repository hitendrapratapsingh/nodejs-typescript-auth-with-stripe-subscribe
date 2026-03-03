import { Request, Response } from "express";
import Stripe from "stripe";
import { config } from "../config/env";
import { Subscription } from "../database/models/Subscription";

const stripe = new Stripe(config.payment.stripeSecretKey, {
  apiVersion: "2023-10-16",
});

export const stripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      config.payment.stripeWebhookSecret
    );
  } catch (err: any) {
    console.log("Webhook signature verification failed.");
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // 🔥 Handle events
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const subscriptionId = session.metadata?.subscriptionId;
    const stripeSubId = session.subscription as string;

    const stripeSubscription = await stripe.subscriptions.retrieve(stripeSubId);

    await Subscription.update(
      {
        providerSubscriptionId: stripeSubId,
        status: "active",
        currentPeriodStart: new Date(
          stripeSubscription.current_period_start * 1000
        ),
        currentPeriodEnd: new Date(
          stripeSubscription.current_period_end * 1000
        ),
      },
      { where: { id: subscriptionId } }
    );
  }

  res.json({ received: true });
};