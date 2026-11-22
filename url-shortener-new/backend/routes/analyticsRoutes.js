const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getSummary,
  getLinkStats,
  getClicksByDay,
} = require("../controllers/analyticsController");

// every analytics route needs a logged-in user
router.use(authMiddleware);

router.get("/summary", getSummary);
router.get("/links", getLinkStats);
router.get("/clicks-by-day", getClicksByDay);

module.exports = router;