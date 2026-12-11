// Runs when no route matched
const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};
const logger = require("../utils/logger");
// Express knows this is an error handler because it has 4 arguments
const errorHandler = (err, req, res, next) => {
 logger.error(err.message, { stack: err.stack, url: req.originalUrl, method: req.method });

  let status = err.statusCode || 500;
  let message = err.message || "Server error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.name === "ValidationError") {
    status = 400;
  } else if (err.code === 11000) {
    status = 409;
    message = "Duplicate value";
  }

  // do not leak internal details of unexpected errors
  if (status === 500 && process.env.NODE_ENV === "production") {
    message = "Server error";
  }

  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };