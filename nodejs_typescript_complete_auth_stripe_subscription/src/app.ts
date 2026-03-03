import express from "express";
import helmet from "helmet";
import hpp from "hpp";
import cors from "cors";
import slowDown from "express-slow-down";
import compression from "compression";
import rateLimit from "express-rate-limit";
import passport from "passport";

import authRoutes from "./modules/auth/auth.routes";
import oauthRoutes from "./modules/auth/oauth/oauth.routes";
import usersRoutes from "./modules/users/users.routes";
import sessionsRoutes from "./modules/sessions/sessions.routes";
import paymentRoutes from "./modules/payment/payment.routes";
import caregiverRoutes from "./modules/caregiver/caregiver.routes";
import subscriptionPlanRoutes from "./modules/subscriptionPlan/subscriptionPlan.routes";
import subscriptionRoutes from "./modules/subscription/subscription.routes";

import { errorHandler } from "./shared/middlewares/error";
import iotRoutes from "./modules/iot/iot.routes";
import { AppError } from "./shared/utils/AppError";
import { stripeWebhook } from "./webhooks/stripe.webhook";

export const app = express();

/* ======================================================
   TRUST PROXY (Production)
====================================================== */
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

/* ======================================================
   REQUEST LOGGER (Helpful Debugging)
====================================================== */
app.use((req, res, next) => {
  console.log(`📌 ${req.method} ${req.originalUrl}`);
  next();
});

/* ======================================================
   SECURITY HEADERS (HELMET)
====================================================== */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    referrerPolicy: { policy: "no-referrer" },
    frameguard: { action: "deny" },
    hidePoweredBy: true,
    noSniff: true,
  })
);

/* ======================================================
   HPP (HTTP PARAMETER POLLUTION)
====================================================== */
app.use(hpp());

/* ======================================================
   CORS CONFIGURATION
====================================================== */
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://localhost:5000",
  "http://localhost:8000",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new AppError("CORS policy: Origin not allowed", 403));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.options("*", cors());

/* ======================================================
   BODY PARSER & COMPRESSION
====================================================== */
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(compression());

/* ======================================================
   GLOBAL RATE LIMITER
====================================================== */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many requests from this IP. Please try again later.",
    });
  },
});

app.use(globalLimiter);

/* ======================================================
   SLOW DOWN (ANTI-BOT)
====================================================== */
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000,
  delayAfter: 50,
  delayMs: () => 500,
});

app.use(speedLimiter);

/* ======================================================
   AUTH RATE LIMITER (STRICT)
====================================================== */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many authentication attempts. Try again later.",
    });
  },
});

app.use("/api/v1/auth", authLimiter);

/* ======================================================
   PASSPORT INIT
====================================================== */
app.use(passport.initialize());

/* ======================================================
   ROOT ROUTE
====================================================== */
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Microservice API is running 🚀",
    version: "v1",
  });
});

/* ======================================================
   ROUTES
====================================================== */
app.get("/favicon.ico", (req, res) => {
  res.status(204).end();
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/auth", oauthRoutes);
app.use("/api/v1/users", usersRoutes);
app.use("/api/v1/payment", paymentRoutes);
app.use("/api/v1/sessions", sessionsRoutes);
app.use("/api/v1/iot", iotRoutes);
app.use("/api/v1/caregivers", caregiverRoutes);
app.use("/api/v1/subscription-plans", subscriptionPlanRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);

app.post(
  "/api/v1/webhooks/stripe",
  express.raw({ type: "application/json" }),
  stripeWebhook
);



/* ======================================================
   404 HANDLER
====================================================== */
app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

/* ======================================================
   GLOBAL ERROR HANDLER
====================================================== */
app.use(errorHandler);