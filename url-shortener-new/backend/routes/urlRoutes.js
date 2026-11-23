
const express = require("express");
const router = express.Router();


const {
  createUrl,
  getUrls,
  getUrlById,
  updateUrl,
  deleteUrl
} = require("../controllers/urlController");

// Import authentication middleware
const authMiddleware = require("../middleware/authMiddleware");


// Create a new short URL
router.post("/", authMiddleware, createUrl);

// Get all URLs of logged-in user
router.get("/", authMiddleware, getUrls);

// Get a single URL by ID
router.get("/:id", authMiddleware, getUrlById);

// Update an existing URL
router.put("/:id", authMiddleware, updateUrl);

// Delete an existing URL
router.delete("/:id", authMiddleware, deleteUrl);

module.exports = router;
