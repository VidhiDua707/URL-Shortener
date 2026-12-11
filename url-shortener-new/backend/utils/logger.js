const { createLogger, format, transports } = require("winston");

const isProd = process.env.NODE_ENV === "production";

const logger = createLogger({
  level: process.env.LOG_LEVEL || "http", // "http" so request logs show up
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json() // structured logging
  ),
  defaultMeta: { service: "url-shortener-api" },
  transports: [
    new transports.Console({
      format: isProd
        ? format.json()
        : format.combine(format.colorize(), format.simple()),
    }),
    new transports.File({ filename: "logs/error.log", level: "error" }),
    new transports.File({ filename: "logs/combined.log" }),
  ],
});

module.exports = logger;