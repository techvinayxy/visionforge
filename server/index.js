require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const sellerRoutes = require("./routes/sellers");
const assistantRoutes = require("./routes/assistant");
const stockNotificationRoutes = require("./routes/stockNotifications");
const inventoryRoutes = require("./routes/inventory");
const orderRoutes = require("./routes/orders");
const sellerProductRoutes = require("./routes/sellerProducts");
const createApiRateLimit = require("./middleware/apiRateLimit");

const app = express();
app.set("trust proxy", 1);

// Baseline browser security headers. HSTS is sent only over HTTPS.
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cache-Control", "no-store");
  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

const PORT = process.env.PORT || 5000;
let databaseConnectionPromise;

const allowedOrigins = new Set([
  ...(process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, "")),
  "https://visionforge-lemon.vercel.app",
]);

function isAllowedOrigin(origin) {
  if (!origin) return true;

  let normalizedOrigin;
  try {
    normalizedOrigin = new URL(origin).origin;
  } catch {
    return false;
  }

  if (allowedOrigins.has(normalizedOrigin)) return true;

  // Permit this project's Vercel preview deployments, but no unrelated Vercel sites.
  return /^https:\/\/visionforge-[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin);
}

// Handle CORS before database initialization so OPTIONS preflights never wait
// for MongoDB and always receive the required headers.
app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (!isAllowedOrigin(origin)) {
    return res.status(403).json({ message: "Origin not allowed by CORS." });
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", new URL(origin).origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Idempotency-Key");
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  return next();
});

app.use(express.json({ limit: "5mb" }));

// Keep basic service health observable even when MongoDB is unavailable.
app.get("/", (_req, res) => {
  res.json({ message: "VISIONFORGE API is running" });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!databaseConnectionPromise) {
    databaseConnectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
      bufferCommands: false,
    }).then(() => {
      console.log("MongoDB Atlas connected successfully.");
      return mongoose.connection;
    }).catch((error) => {
      databaseConnectionPromise = null;
      throw error;
    });
  }

  return databaseConnectionPromise;
}

// Vercel Functions are stateless and may cold-start. Reuse Mongoose's
// connection within a warm instance, and connect before database-backed routes.
app.use(async (_req, res, next) => {
  try {
    await connectToDatabase();
    return next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    return res.status(503).json({
      message: "The database is temporarily unavailable. Please try again.",
    });
  }
});

authRoutes.use(createApiRateLimit({ scope: "auth", limit: 20, windowMs: 15 * 60 * 1000 }));
sellerRoutes.use(createApiRateLimit({ scope: "seller", limit: 40, windowMs: 15 * 60 * 1000 }));
sellerProductRoutes.use(createApiRateLimit({ scope: "seller-products", limit: 60, windowMs: 15 * 60 * 1000 }));
assistantRoutes.use(createApiRateLimit({ scope: "assistant", limit: 10, windowMs: 60 * 1000 }));
app.use("/api/auth", authRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/seller-products", sellerProductRoutes);
app.use("/api/assistant", assistantRoutes);
// Register the public subscribe path explicitly at app level so Vercel's
// Express route discovery exposes the preflight and POST endpoints reliably.
app.options("/api/stock-notifications/subscribe", (_req, res) => res.status(204).end());
app.post("/api/stock-notifications/subscribe", createApiRateLimit({ scope: "stock-notifications", limit: 5, windowMs: 60 * 60 * 1000 }), stockNotificationRoutes.subscribeToStockNotifications);
app.use("/api/stock-notifications", stockNotificationRoutes);
inventoryRoutes.use(createApiRateLimit({ scope: "inventory", limit: 60, windowMs: 15 * 60 * 1000 }));
orderRoutes.use(createApiRateLimit({ scope: "orders", limit: 20, windowMs: 15 * 60 * 1000 }));
app.use("/api/inventory", inventoryRoutes);
app.use("/api/orders", orderRoutes);

app.use((error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("Unhandled API error:", error.message);
  return res.status(500).json({
    message: "An unexpected server error occurred.",
  });
});

async function startServer() {
  await connectToDatabase();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VISIONFORGE API listening on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = app;
