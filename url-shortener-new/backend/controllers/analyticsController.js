const mongoose = require("mongoose");
const Url = require("../models/Url");
const Click = require("../models/Click");

// aggregate() does NOT auto-convert strings to ObjectId, so we convert ourselves
const toObjectId = (id) => new mongoose.Types.ObjectId(id);

// GET /api/analytics/summary
// -> { totalLinks, totalClicks, averageClicks }
const getSummary = async (req, res, next) => {
  try {
    const userId = toObjectId(req.user.id);

    const [totalLinks, totalClicks] = await Promise.all([
      Url.countDocuments({ user: userId }),
      Click.countDocuments({ user: userId }),
    ]);

    // avoid divide-by-zero when the user has no links yet
    const averageClicks =
      totalLinks > 0 ? Number((totalClicks / totalLinks).toFixed(1)) : 0;

    res.json({ totalLinks, totalClicks, averageClicks });
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/links
// -> every link of the user with its click count (newest first)
const getLinkStats = async (req, res, next) => {
  try {
    const userId = toObjectId(req.user.id);

    const [urls, counts] = await Promise.all([
      Url.find({ user: userId }).sort({ createdAt: -1 }).lean(),
      // group all clicks by link and count them
      Click.aggregate([
        { $match: { user: userId } },
        { $group: { _id: "$url", clicks: { $sum: 1 } } },
      ]),
    ]);

    const clickMap = new Map(counts.map((c) => [String(c._id), c.clicks]));

    const links = urls.map((u) => ({
      _id: u._id,
      originalUrl: u.originalUrl,
      shortCode: u.shortCode,
      createdAt: u.createdAt,
      clicks: clickMap.get(String(u._id)) || 0,
    }));

    res.json(links);
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/clicks-by-day?days=7
// -> [{ date: '2026-11-16', clicks: 3 }, ...] (days with no clicks show 0)
const getClicksByDay = async (req, res, next) => {
  try {
    const userId = toObjectId(req.user.id);

    let days = parseInt(req.query.days, 10);
    if (Number.isNaN(days) || days < 1) days = 7;
    if (days > 90) days = 90;

    // start of the day (UTC), `days - 1` days ago
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (days - 1));

    const rows = await Click.aggregate([
      { $match: { user: userId, createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          clicks: { $sum: 1 },
        },
      },
    ]);

    const byDate = new Map(rows.map((r) => [r._id, r.clicks]));

    // fill the missing days with 0 so the chart has no gaps
    const result = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      result.push({ date: key, clicks: byDate.get(key) || 0 });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getLinkStats, getClicksByDay };