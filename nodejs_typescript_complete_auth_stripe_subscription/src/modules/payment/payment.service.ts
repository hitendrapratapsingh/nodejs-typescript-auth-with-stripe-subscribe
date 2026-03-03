import { PaymentFactory } from "../../shared/utils/payment.factory";

export class PaymentService {
  private provider = PaymentFactory.getProvider();

  async createCustomer(user: any) {
    return this.provider.createCustomer(user);
  }

  async createPayment(data: any) {
    return this.provider.createPayment(data);
  }

  async createSubscription(data: any) {
    return this.provider.createSubscription(data);
  }

  async cancelSubscription(subscriptionId: string) {
    return this.provider.cancelSubscription(subscriptionId);
  }


    async createStripeProduct(data: any) {
    return this.provider.createProduct(data);
    }

    async createStripePrice(data: any) {
    return this.provider.createPrice(data);
    }

    async getStripeProducts() {
      return this.provider.getProducts();
    }

    async getStripePrices() {
      return this.provider.getPrices();
    }

    async getStripePricesByProduct(productId: string) {
      return this.provider.getPricesByProduct(productId);
    }

}