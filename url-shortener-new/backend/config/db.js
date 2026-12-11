const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]); // Google and Cloudflare DNS
const logger = require("../utils/logger");
const mongoose = require("mongoose");


// Connects to MongoDB Atlas using the URI stored in .env
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    logger.error("MONGO_URI is missing. Create backend/.env (see .env.example)");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    logger.info("MongoDB connected");
  } catch (error) {
    logger.error("MongoDB connection failed", { error: error.message });
    process.exit(1);
  }
};

module.exports = connectDB;