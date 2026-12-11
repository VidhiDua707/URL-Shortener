const Redis = require("ioredis");
const logger = require("../utils/logger");

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});

let errorLogged = false;

redis.on("connect", () => {
  errorLogged = false;
  logger.info("Redis connected");
});

redis.on("error", () => {
  // sirf ek baar warning dikhao, baar baar nahi
  if (!errorLogged) {
    logger.warn("Redis not available, app is running without cache");
    errorLogged = true;
  }
});

module.exports = redis;