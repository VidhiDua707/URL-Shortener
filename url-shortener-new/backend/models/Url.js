const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema(
  {
    originalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    // the short code, e.g. "Ab3xYz" (must be unique)
    shortCode: {
      type: String,
      required: true,
      unique: true,
    },
    // which user owns this link (from the JWT: req.user.id)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("Url", urlSchema);