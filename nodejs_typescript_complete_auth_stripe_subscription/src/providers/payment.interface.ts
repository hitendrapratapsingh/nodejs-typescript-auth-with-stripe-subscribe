export interface IPaymentProvider {
  createCustomer(user: any): Promise<string>;
  createPayment(data: any): Promise<any>;
  createSubscription(data: any): Promise<any>;
  cancelSubscription(subscriptionId: string): Promise<any>;
}