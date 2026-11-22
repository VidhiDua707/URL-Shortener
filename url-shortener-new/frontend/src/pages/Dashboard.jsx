import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BACKEND_URL } from "../services/api";
import {
  getSummary,
  getLinkStats,
  getClicksByDay,
} from "../services/analyticsService";
import StatCard from "../components/StatCard";
import ClickChart from "../components/ClickChart";
import {
  ClicksIcon,
  LinkIcon,
  ChartIcon,
  CopyIcon,
  CheckIcon,
  ExternalIcon,
  ClockIcon,
  ArrowRightIcon,
} from "../components/Icons";
import "../styles/dashboard.css";

const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

// "http://localhost:5000" -> "localhost:5000"
const HOST = BACKEND_URL.replace(/^https?:\/\//, "");

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [links, setLinks] = useState([]);
  const [days, setDays] = useState(7);
  const [chartData, setChartData] = useState([]);
  const [copiedId, setCopiedId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // summary + links: loaded once when the page opens
  useEffect(() => {
    let ignore = false; // avoids updating state after the page is closed

    const load = async () => {
      try {
        const [summaryData, allLinks] = await Promise.all([
          getSummary(),
          getLinkStats(),
        ]);
        if (ignore) return;
        setSummary(summaryData);
        setLinks(allLinks);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, []);

  // chart: reloaded whenever the selected range changes
  useEffect(() => {
    let ignore = false;
    getClicksByDay(days)
      .then((data) => {
        if (!ignore) setChartData(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [days]);

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(`${BACKEND_URL}/${link.shortCode}`);
      setCopiedId(link._id);
      setTimeout(() => setCopiedId(""), 1500);
    } catch {
      // clipboard blocked by the browser - nothing to do
    }
  };

  const topLinks = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 3);

  return (
    <div className="dash-grid">
      <div className="dash-column">
        {error && <p className="page-error">{error}</p>}

        <section className="sl-card">
          <div className="sl-card-head">
            <h2 className="sl-card-title">Performance</h2>
            <select
              className="sl-select"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              aria-label="Select time range"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </div>

          <div className="stat-row">
            <StatCard
              icon={<ClicksIcon size={22} />}
              title="Total Clicks"
              value={summary ? summary.totalClicks : "-"}
            />
            <StatCard
              icon={<LinkIcon size={22} />}
              title="Total Links"
              value={summary ? summary.totalLinks : "-"}
            />
            <StatCard
              icon={<ChartIcon size={22} />}
              title="Average Clicks"
              value={summary ? summary.averageClicks : "-"}
            />
          </div>

          <ClickChart data={chartData} />
        </section>

        <section className="sl-card">
          <div className="sl-card-head">
            <h2 className="sl-card-title">Engagement all time</h2>
            <span className="sl-muted">{links.length} Result(s)</span>
          </div>

          {loading ? (
            <p className="sl-muted">Loading...</p>
          ) : links.length === 0 ? (
            <p className="sl-muted">No links yet. Create your first short URL!</p>
          ) : (
            <div className="link-list">
              {links.slice(0, 5).map((link) => {
                const shortUrl = `${BACKEND_URL}/${link.shortCode}`;
                return (
                  <article className="link-item" key={link._id}>
                    <div className="link-item-top">
                      <a
                        className="link-short"
                        href={shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{HOST}/</span>
                        {link.shortCode}
                      </a>

                      <div className="link-actions">
                        <span className="link-clicks">{link.clicks} clicks</span>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Copy link"
                          onClick={() => copyLink(link)}
                        >
                          {copiedId === link._id ? (
                            <CheckIcon size={16} />
                          ) : (
                            <CopyIcon size={16} />
                          )}
                        </button>
                        <a
                          className="icon-btn"
                          href={shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open link"
                        >
                          <ExternalIcon size={16} />
                        </a>
                      </div>
                    </div>

                    <p className="link-original" title={link.originalUrl}>
                      {link.originalUrl}
                    </p>

                    <div className="link-date">
                      <ClockIcon size={14} />
                      {formatDateTime(link.createdAt)}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <aside className="dash-column">
        <section className="sl-card">
          <h2 className="sl-card-title side-title">Create new link</h2>
          <p className="sl-muted side-text">
            Create, short, and manage your links.
          </p>
          <Link to="/shorten" className="sl-btn sl-btn-block">
            Create Link
            <ArrowRightIcon size={18} />
          </Link>
        </section>

        <section className="sl-card">
          <h2 className="sl-card-title side-title">Top performing</h2>
          {topLinks.length === 0 ? (
            <p className="sl-muted">No clicks yet.</p>
          ) : (
            <ol className="top-list">
              {topLinks.map((link, index) => (
                <li key={link._id}>
                  <span className="top-rank">{index + 1}</span>
                  <span className="top-code">{link.shortCode}</span>
                  <span className="top-clicks">{link.clicks} clicks</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </aside>
    </div>
  );
}

export default Dashboard;