import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 5000,
  baseUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`,

  db: {
    name: process.env.DB_DATABASE || "",
    user: process.env.DB_USER || "",
    pass: process.env.DB_PASS || "",
    host: process.env.DB_HOST || "",
  },

  jwt: {
    accessSecret: process.env.ACCESS_TOKEN_SECRET || "",
    refreshSecret: process.env.REFRESH_TOKEN_SECRET || "",
    accessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  },

  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 465,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },

  oauth: {
    googleClientId: process.env.GOOGLE_CLIENT_ID || "",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    googleCallbackUrl:
      process.env.GOOGLE_CALLBACK_URL ||
      "http://localhost:5000/api/v1/auth/google/callback",
  },


  aws: {
    region: process.env.AWS_REGION || "",
    iotEndpoint: process.env.AWS_IOT_ENDPOINT || "",
  },

  payment: {
    provider: process.env.PAYMENT_PROVIDER || "stripe",
    stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
    stripePublicKey: process.env.STRIPE_PUBLIC_KEY || "",
  },

  cognito: {
    userPoolId: process.env.COGNITO_USER_POOL_ID!,
    clientId: process.env.COGNITO_CLIENT_ID!,
    region: process.env.COGNITO_REGION!,
  },

  clientUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`,


};