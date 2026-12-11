const morgan = require("morgan");
const logger = require("../utils/logger");

const stream = {
  write: (message) => logger.http("request", JSON.parse(message)),
};

module.exports = morgan(
  (tokens, req, res) =>
    JSON.stringify({
      method: tokens.method(req, res),
      url: tokens.url(req, res),
      status: Number(tokens.status(req, res)),
      responseTimeMs: Number(tokens["response-time"](req, res)),
      ip: req.ip,
    }),
  { stream }
);