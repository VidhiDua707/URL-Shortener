const Url = require("../models/Url");
const generateCode = require("../utils/generateCode");
const validateUrl = require("../utils/validateUrl");
const logger = require("../utils/logger");
const { delCache } = require("../utils/cache");

// Create a new short URL
const createUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;

    // Validate the original URL
    if (!validateUrl(originalUrl)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid HTTP or HTTPS URL",
      });
    }

    // Get the logged-in user's ID
    const userId = req.user.id || req.user._id || req.user.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    // Generate a unique short code
    let shortCode;
    let existingUrl;

    do {
      shortCode = generateCode();
      existingUrl = await Url.findOne({ shortCode });
    } while (existingUrl);

    // Save the URL in MongoDB
    const newUrl = await Url.create({
      originalUrl: originalUrl.trim(),
      shortCode,
      user: userId,
    });

    logger.info("Short URL created", { shortCode, userId });

    // Send success response
    return res.status(201).json({
      success: true,
      message: "Short URL created successfully",
      data: newUrl,
    });
  } catch (error) {
    logger.error("Create URL Error", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Server error while creating URL",
    });
  }
};

// Get all URLs belonging to the logged-in user
const getUrls = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;

    // Get page, limit and search query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    // Calculate records to skip
    const skip = (page - 1) * limit;

    // Filter URLs by user
    const filter = { user: userId };

    // Search by original URL or short code
    if (search.trim()) {
      filter.$or = [
        { originalUrl: { $regex: search, $options: "i" } },
        { shortCode: { $regex: search, $options: "i" } },
      ];
    }

    // Fetch URLs and total count
    const urls = await Url.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalUrls = await Url.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: urls,
      pagination: {
        totalUrls,
        currentPage: page,
        totalPages: Math.ceil(totalUrls / limit),
        limit,
      },
    });
  } catch (error) {
    logger.error("Get URLs Error", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Server error while fetching URLs",
    });
  }
};

// Get a single URL by its ID
const getUrlById = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;
    const { id } = req.params;

    // Find URL belonging to the logged-in user
    const url = await Url.findOne({
      _id: id,
      user: userId,
    });

    // Check if URL exists
    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: url,
    });
  } catch (error) {
    logger.error("Get URL By ID Error", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Server error while fetching URL",
    });
  }
};

// Update an existing URL
const updateUrl = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;
    const { id } = req.params;
    const { originalUrl } = req.body;

    // Validate the new URL
    if (!validateUrl(originalUrl)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid HTTP or HTTPS URL",
      });
    }

    // Find and update URL belonging to the logged-in user
    const updatedUrl = await Url.findOneAndUpdate(
      { _id: id, user: userId },
      { originalUrl: originalUrl.trim() },
      { new: true, runValidators: true }
    );

    // Check if URL exists
    if (!updatedUrl) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    // Remove the old cached entry so the redirect uses the new URL
    await delCache(`url:${updatedUrl.shortCode}`);

    return res.status(200).json({
      success: true,
      message: "URL updated successfully",
      data: updatedUrl,
    });
  } catch (error) {
    logger.error("Update URL Error", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Server error while updating URL",
    });
  }
};

// Delete an existing URL
const deleteUrl = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;
    const { id } = req.params;

    // Find and delete URL belonging to the logged-in user
    const deletedUrl = await Url.findOneAndDelete({
      _id: id,
      user: userId,
    });

    // Check if URL exists
    if (!deletedUrl) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    // Remove from cache so the deleted link stops redirecting
    await delCache(`url:${deletedUrl.shortCode}`);

    return res.status(200).json({
      success: true,
      message: "URL deleted successfully",
      data: deletedUrl,
    });
  } catch (error) {
    logger.error("Delete URL Error", {
      error: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Server error while deleting URL",
    });
  }
};

module.exports = {
  createUrl,
  getUrls,
  getUrlById,
  updateUrl,
  deleteUrl,
};