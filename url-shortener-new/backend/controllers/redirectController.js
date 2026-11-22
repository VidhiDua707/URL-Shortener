const Url = require("../models/Url");
const Click = require("../models/Click");

// GET /:code  ->  record the click, then redirect to the original URL
const redirectToOriginal = async (req, res, next) => {
  try {
    const { code } = req.params;

    const url = await Url.findOne({ shortCode: code });
    if (!url) {
      return res.status(404).json({ message: "Short link not found" });
    }

    // A logging problem must never stop the user from reaching the site
    try {
      await Click.create({
        url: url._id,
        user: url.user,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        referrer: req.get("referer"),
      });
    } catch (logError) {
      console.error("Could not save click:", logError.message);
    }

    // 302 (temporary) so the browser does NOT cache it and every click hits our server
    return res.redirect(302, url.originalUrl);
  } catch (error) {
    next(error);
  }
};

module.exports = { redirectToOriginal };