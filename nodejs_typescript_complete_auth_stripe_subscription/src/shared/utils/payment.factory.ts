import { config } from "../../config/env";
import { StripeProvider } from "../../providers/stripe.provider";
import { IPaymentProvider } from "../../providers/payment.interface";

export class PaymentFactory {
  static getProvider(): IPaymentProvider {
    const provider = config.payment.provider?.toLowerCase();

    switch (provider) {
      case "stripe":
        return new StripeProvider();

      default:
        throw new Error(`Unsupported payment provider: ${provider}`);
    }
  }
}