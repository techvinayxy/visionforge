const crypto = require("crypto");
const ApiRateLimit = require("../models/ApiRateLimit");

function createApiRateLimit({ scope, limit, windowMs }) {
  if (!scope || !Number.isInteger(limit) || limit < 1 || !Number.isInteger(windowMs) || windowMs < 1000) {
    throw new Error("Invalid API rate-limit configuration.");
  }

  return async function apiRateLimit(req, res, next) {
    const now = Date.now();
    const windowStart = Math.floor(now / windowMs) * windowMs;
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 32);
    const key = `${scope}:${ipHash}:${windowStart}`;
    const expiresAt = new Date(windowStart + windowMs + 60_000);

    try {
      try {
        await ApiRateLimit.updateOne(
          { key },
          { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
          { upsert: true }
        );
      } catch (error) {
        // Concurrent first requests can race on the unique key. Retry as an update.
        if (error.code !== 11000) throw error;
        await ApiRateLimit.updateOne({ key }, { $inc: { count: 1 } });
      }

      const bucket = await ApiRateLimit.findOne({ key }).select("count").lean();
      const count = Number(bucket?.count || 0);
      const remainingMs = Math.max(0, windowStart + windowMs - now);
      res.setHeader("RateLimit-Limit", String(limit));
      res.setHeader("RateLimit-Remaining", String(Math.max(0, limit - count)));
      res.setHeader("RateLimit-Reset", String(Math.ceil(remainingMs / 1000)));

      if (count > limit) {
        res.setHeader("Retry-After", String(Math.max(1, Math.ceil(remainingMs / 1000))));
        return res.status(429).json({ message: "Too many requests. Please wait and try again." });
      }

      return next();
    } catch (error) {
      console.error("API rate limiter unavailable:", error.message);
      return res.status(503).json({ message: "This service is temporarily unavailable. Please try again shortly." });
    }
  };
}

module.exports = createApiRateLimit;
