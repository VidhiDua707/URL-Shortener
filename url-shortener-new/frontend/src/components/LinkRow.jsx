import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../services/api";
import { Icon } from "./Icons";

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// One link card: title + destination, short link, and action buttons.
// Props: link ({ _id, originalUrl, shortCode, clicks? }), onDelete (optional)
function LinkRow({ link, onDelete }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const shortUrl = `${BACKEND_URL}/${link.shortCode}`;
  const shortLabel = shortUrl.replace(/^https?:\/\//, "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked by the browser - nothing to do
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "SnapLink", url: shortUrl });
        return;
      } catch {
        // user cancelled the share sheet
        return;
      }
    }
    copy();
  };

  return (
    <article className="link-row">
      <div className="link-info">
        <h3>{hostOf(link.originalUrl)}</h3>
        <p title={link.originalUrl}>
          <Icon name="hash" size={14} />
          <span>{link.originalUrl}</span>
        </p>
      </div>

      <a className="link-short" href={shortUrl} target="_blank" rel="noreferrer">
        <Icon name="link" size={18} />
        {shortLabel}
      </a>

      <div className="link-actions">
        {typeof link.clicks === "number" && (
          <span className="chip">{link.clicks} clicks</span>
        )}

        <button type="button" className={copied ? "act show" : "act"} onClick={copy}>
          <Icon name={copied ? "check" : "copy"} />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>

        <button type="button" className="act" onClick={() => navigate("/analytics")}>
          <Icon name="chart" />
          <span>Statistics</span>
        </button>

        <button type="button" className="act" onClick={share}>
          <Icon name="share" />
          <span>Share</span>
        </button>

        {onDelete && (
          <button
            type="button"
            className="act danger"
            onClick={() => onDelete(link._id)}
          >
            <Icon name="trash" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </article>
  );
}

export default LinkRow;