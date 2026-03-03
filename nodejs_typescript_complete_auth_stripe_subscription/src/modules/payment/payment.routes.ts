import { Router } from "express";
import {
  createPayment,
  createSubscription,
  cancelSubscription,
  registerStripeCustomer,
  createProduct,
  createPrice,
  getProducts,
  getPrices,
  getPricesByProduct
} from "./payment.controller";

import { authMiddleware } from "../../shared/middlewares/auth";

const router = Router();

console.log("authMiddleware:", authMiddleware);
console.log("registerStripeCustomer:", registerStripeCustomer);

router.post("/customer", authMiddleware, registerStripeCustomer);
router.post("/checkout", authMiddleware, createPayment);
router.post("/subscribe", authMiddleware, createSubscription);
router.delete("/subscription/:subscriptionId", authMiddleware, cancelSubscription);
router.post("/product", authMiddleware, createProduct);
router.post("/price", authMiddleware, createPrice);
router.get("/products", authMiddleware, getProducts);
router.get("/prices", authMiddleware, getPrices);
router.get("/products/:productId/prices", authMiddleware, getPricesByProduct);

export default router;