const mongoose = require("mongoose");

// One document = one visit to a short link.
const clickSchema = new mongoose.Schema(
  {
    // Which short link was opened (Member 1's Url model)
    url: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Url",
      required: true,
      index: true,
    },
    // Owner of that link. Stored here too so analytics can filter by user fast.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    ipAddress: { type: String },
    userAgent: { type: String },
    referrer: { type: String },
  },
  {
    // only createdAt is needed (the time of the click)
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model("Click", clickSchema);