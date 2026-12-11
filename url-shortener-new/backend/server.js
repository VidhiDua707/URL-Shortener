require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const logger = require("./utils/logger");
const requestLogger = require("./middleware/requestLogger");

const app = express();
app.set("trust proxy", 1);      // IMPORTANT: nginx gateway ke peeche real client IP milega
app.use(requestLogger);         // cors se pehle

app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json()); // lets us read req.body

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Member 2 - authentication
app.use("/api/auth", require("./routes/authRoutes"));

// Member 1 - links. A Router is a function; an empty (not yet pushed) file is {}
const urlRoutes = require("./routes/urlRoutes");
if (typeof urlRoutes === "function") {
  app.use("/api/urls", urlRoutes);
} else {
  console.warn("urlRoutes.js is empty - /api/urls is not mounted yet");
}

// Member 3 - analytics
app.use("/api/analytics", require("./routes/analyticsRoutes"));

// Short link redirect: keep it AFTER the /api routes
app.use("/", require("./routes/redirectRoutes"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
});