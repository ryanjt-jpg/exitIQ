import crypto from "crypto";
import rateLimit from "express-rate-limit";

export const apiKeyRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.body?.apiKey || req.headers["x-api-key"] || req.ip
});

export const interviewStartRateLimit = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 1,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const ip = req.ip || "unknown";
    return crypto.createHash("sha256").update(ip).digest("hex");
  }
});
