import { ApiError } from "../utils/ApiError.js";

const windowMs = 60 * 1000;
const maxRequests = 120;
const hits = new Map();

/** Simple in-memory rate limit for unauthenticated public routes */
export const publicRateLimit = (req, _res, next) => {
  const key = req.ip || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const entry = hits.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }

  entry.count += 1;
  hits.set(key, entry);

  if (entry.count > maxRequests) {
    return next(new ApiError(429, "Too many requests. Please try again later."));
  }

  next();
};
