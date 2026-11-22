const express = require("express");
const router = express.Router();
const { redirectToOriginal } = require("../controllers/redirectController");

// Public route (no login needed) - anyone can open a short link
router.get("/:code", redirectToOriginal);

module.exports = router;