import Stripe from "stripe";
import { IPaymentProvider } from "./payment.interface";
import { config } from "../config/env";
import { PaymentCustomer } from "../database";
import { User } from "../database/models/User";
import { Subscription } from "../database/models/Subscription";

export class StripeProvider implements IPaymentProvider {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(config.payment.stripeSecretKey, {
        apiVersion: "2023-10-16",
    });
  }

  async createCustomer(user: any) {
    const userId = user?.sub;

    if (!userId) {
        throw new Error("Invalid user payload");
    }

    // 1️⃣ Get full user from DB
    const dbUser = await User.findByPk(userId);

    if (!dbUser) {
        throw new Error("User not found");
    }

    // 2️⃣ Check existing customer
    const existing = await PaymentCustomer.findOne({
        where: {
        userId,
        provider: "stripe",
        },
    });

    if (existing) {
        return existing.providerCustomerId;
    }

    // 3️⃣ Create Stripe customer
    const customer = await this.stripe.customers.create({
        name: dbUser.name,
        email: dbUser.email,
        metadata: {
        userId: userId.toString(),
        },
    });

    // 4️⃣ Save in DB
    await PaymentCustomer.create({
        userId,
        provider: "stripe",
        providerCustomerId: customer.id,
    });

    return customer.id;
    }


  async createPayment(data: any) {
    const { userId, amount, currency, description } = data;

    // 1️⃣ Create DB Payment Record (pending)
    const payment = await Payment.create({
      userId,
      provider: "stripe",
      amount,
      currency,
      description,
      status: "pending",
    });

    // 2️⃣ Create Stripe Checkout Session
    const session = await this.stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency,
            product_data: { name: description || "Payment" },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: userId.toString(),
        paymentId: payment.id.toString(), // 🔥 important
      },
      success_url: `${config.CLIENT_URL}/success`,
      cancel_url: `${config.CLIENT_URL}/cancel`,
    });

    // 3️⃣ Save Stripe Session ID
    payment.providerSessionId = session.id;
    await payment.save();

    return session;
  }

  async createSubscription(data: any) {
    const { userId, priceId } = data;

    if (!userId || !priceId) {
        throw new Error("Missing userId or priceId");
    }

    // 1️⃣ Get Stripe Customer
    const paymentCustomer = await PaymentCustomer.findOne({
        where: { userId, provider: "stripe" },
    });

    if (!paymentCustomer) {
        throw new Error("Stripe customer not found. Create customer first.");
    }

    // 2️⃣ Create pending subscription record
    const subscription = await Subscription.create({
        userId,
        provider: "stripe",
        providerCustomerId: paymentCustomer.providerCustomerId,
        priceId,
        status: "pending",
    });

    // 3️⃣ Create Checkout Session (subscription mode)
    const session = await this.stripe.checkout.sessions.create({
        mode: "subscription",
        customer: paymentCustomer.providerCustomerId,
        line_items: [
        {
            price: priceId,
            quantity: 1,
        },
        ],
        metadata: {
        userId: userId.toString(),
        subscriptionId: subscription.id.toString(),
        },
        success_url: `${config.clientUrl}/success`,
        cancel_url: `${config.clientUrl}/cancel`,
    });

    subscription.providerSessionId = session.id;
    await subscription.save();

    return session;
  }

  async cancelSubscription(subscriptionId: string) {
    return this.stripe.subscriptions.cancel(subscriptionId);
  }

async createProduct(data: any) {
const { name, description } = data;

const product = await this.stripe.products.create({
    name,
    description,
});

return product;
}

async createPrice(data: any) {
const { productId, amount, currency, interval } = data;

const price = await this.stripe.prices.create({
    unit_amount: Math.round(amount * 100),
    currency,
    recurring: {
    interval, // "month" | "year"
    },
    product: productId,
});

return price;
}

async getProducts() {
  const products = await this.stripe.products.list({
    active: true,
    limit: 100,
  });

  return products.data;
}

async getPrices() {
  const prices = await this.stripe.prices.list({
    active: true,
    limit: 100,
    expand: ["data.product"], // includes product details
  });

  return prices.data;
}

async getPricesByProduct(productId: string) {
  const prices = await this.stripe.prices.list({
    product: productId,
    active: true,
  });

  return prices.data;
}




}