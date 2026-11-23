const validateUrl = (url) => {
  try {
    if (!url || typeof url !== "string") {
      return false;
    }

    url = url.trim();
    const parsedUrl = new URL(url);

    if (
      parsedUrl.protocol !== "http:" &&
      parsedUrl.protocol !== "https:"
    ) {
      return false;
    }

    if (!parsedUrl.hostname || !parsedUrl.hostname.includes(".")) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

module.exports = validateUrl;