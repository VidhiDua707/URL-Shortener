const Url = require("../models/Url");
const Click = require("../models/Click");
const logger = require("../utils/logger");
const { getCache, setCache } = require("../utils/cache");

const redirectToOriginal = async (req, res, next) => {
  try {
    const { code } = req.params;
    const cacheKey = `url:${code}`;

    // 1) Cache-aside: pehle Redis
    let urlData = await getCache(cacheKey);

    if (urlData) {
      logger.debug("Cache HIT", { code });
    } else {
      logger.debug("Cache MISS", { code });
      // 2) Miss -> MongoDB
      const url = await Url.findOne({ shortCode: code });
      if (!url) {
        return res.status(404).json({ message: "Short link not found" });
      }
      urlData = {
        id: url._id.toString(),
        user: url.user.toString(),
        originalUrl: url.originalUrl,
      };
      // 3) Redis me store (TTL ke saath)
      await setCache(cacheKey, urlData);
    }

    // Click analytics har baar save hoti hai (cache hit par bhi)
    try {
      await Click.create({
        url: urlData.id,
        user: urlData.user,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
        referrer: req.get("referer"),
      });
    } catch (logError) {
      logger.error("Could not save click", { error: logError.message });
    }

    return res.redirect(302, urlData.originalUrl);
  } catch (error) {
    next(error);
  }
};

module.exports = { redirectToOriginal };