
import { useState } from "react";
import { createUrl } from "../services/urlService";
import { BACKEND_URL } from "../services/api";
import "../styles/shorten.css";

function Shorten() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShortUrl("");

    try {
      setLoading(true);

      const response = await createUrl(originalUrl.trim());
      const savedUrl = response.data;

      setShortUrl(`${BACKEND_URL}/${savedUrl.shortCode}`);
      setOriginalUrl("");
    } catch (err) {
      setError(err.message || "Unable to shorten URL");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shorten-page">
      <div className="shorten-container">
        <h2>Shorten Your URL</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="url"
            placeholder="Enter your long URL"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Shortening..." : "Shorten URL"}
          </button>
        </form>

        {error && <p className="shorten-error">{error}</p>}

        {shortUrl && (
          <div className="shorten-result">
            <p>Your shortened URL:</p>
            <a href={shortUrl} target="_blank" rel="noreferrer">
              {shortUrl}
            </a>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(shortUrl)}
            >
              Copy
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Shorten;
