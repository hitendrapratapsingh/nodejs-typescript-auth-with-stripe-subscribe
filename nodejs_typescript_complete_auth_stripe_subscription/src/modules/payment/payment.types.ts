export interface CreatePaymentDto {
  amount: number;
  currency: string;
  userId: string;
  description?: string;
}

export interface CreateSubscriptionDto {
  priceId: string;
  userId: string;
}