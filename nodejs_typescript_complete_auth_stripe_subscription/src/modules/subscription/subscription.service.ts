import Stripe from "stripe";
import { config } from "../../config/env";
import { Subscription } from "../../database/models/Subscription";
import { SubscriptionPlan } from "../../database/models/SubscriptionPlan";
import { SubscriptionPlanProvider } from "../../database/models/SubscriptionPlanProvider";
import { PaymentCustomer } from "../../database/models/PaymentCustomer";
import { AppError } from "../../shared/utils/AppError";

const stripe = new Stripe(config.payment.stripeSecretKey, {
  apiVersion: "2023-10-16",
});

export class SubscriptionService {

  /* ================= CREATE ================= */
  static async createSubscription(data: any) {
  const { userId, planId, provider } = data;

  // 1️⃣ Check existing active subscription
  const existing = await Subscription.findOne({
    where: { userId, status: "active" },
  });

  if (existing) {
    throw new AppError("User already has active subscription", 400);
  }

  // 2️⃣ Get plan
  const plan = await SubscriptionPlan.findByPk(planId);
  if (!plan) {
    throw new AppError("Plan not found", 404);
  }

  // 3️⃣ Get provider mapping
  const mapping = await SubscriptionPlanProvider.findOne({
    where: {
      plan_id: planId,
      provider,
      is_active: true,
    },
  });

  if (!mapping) {
    throw new AppError("Provider mapping not found", 400);
  }

  // 4️⃣ Get or Create Stripe Customer
  let customer = await PaymentCustomer.findOne({
    where: { userId, provider: "stripe" },
  });

  if (!customer) {
    const stripeCustomer = await stripe.customers.create({
      metadata: {
        userId: userId.toString(),
      },
    });

    customer = await PaymentCustomer.create({
      userId,
      provider: "stripe",
      providerCustomerId: stripeCustomer.id,
    });
  }

  // 5️⃣ Create local subscription (status: incomplete)
  const localSubscription = await Subscription.create({
    userId,
    planId,
    provider,
    providerSubscriptionId: "temp_" + Date.now(), // will update in webhook
    providerPriceId: mapping.external_id,
    status: "incomplete",
    cancelAtPeriodEnd: false,
  });

  // 6️⃣ Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customer.providerCustomerId,
    line_items: [
      {
        price: mapping.external_id,
        quantity: 1,
      },
    ],
    metadata: {
      subscriptionId: localSubscription.id.toString(),
      userId: userId.toString(),
    },
    success_url: `${config.baseUrl}/subscription-success`,
    cancel_url: `${config.baseUrl}/subscription-cancel`,
  });

  return { sessionId: session.id };
}

  /* ================= GET USER SUB ================= */
  static async getUserSubscription(userId: number) {
    return Subscription.findOne({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });
  }

  /* ================= CANCEL ================= */
  static async cancelSubscription(id: string) {
    const subscription = await Subscription.findByPk(id);
    if (!subscription) throw new AppError("Subscription not found", 404);

    await stripe.subscriptions.cancel(subscription.providerSubscriptionId);

    subscription.status = "canceled";
    await subscription.save();
  }
}