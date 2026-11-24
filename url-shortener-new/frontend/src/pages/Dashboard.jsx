import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createUrl, deleteUrl } from "../services/urlService";
import { getSummary, getLinkStats } from "../services/analyticsService";
import StatCard from "../components/StatCard";
import LinkRow from "../components/LinkRow";
import { Icon } from "../components/Icons";

function Dashboard() {
  const [url, setUrl] = useState("");
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(null); // newest link, shown under the form
  const [summary, setSummary] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0); // bump to refetch

  useEffect(() => {
    let ignore = false;
    Promise.all([getSummary(), getLinkStats()])
      .then(([summaryData, allLinks]) => {
        if (ignore) return;
        setSummary(summaryData);
        setLinks(
          [...allLinks].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          )
        );
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [reload]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      const response = await createUrl(url.trim());
      setCreated(response.data);
      setUrl("");
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message || "Unable to shorten URL");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this link?")) return;
    try {
      await deleteUrl(id);
      if (created?._id === id) setCreated(null);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const now = new Date();
  const addedThisMonth = links.filter((l) => {
    const d = new Date(l.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return (
    <>
      <section className="hero">
        <span className="blob blob-mint" />
        <span className="blob blob-cream" />

        <div className="container">
          <h1 className="hero-title">
            Create Your
            <br />
            <mark>Short</mark> Link
          </h1>
          <p className="hero-sub">
            Shorten, share and track every link from one clean dashboard.
          </p>

          <div className="shorten-card">
            <form className="shorten-form" onSubmit={handleSubmit}>
              <Icon name="link" size={20} />
              <input
                type="url"
                placeholder="Paste long url to shorten it"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
              <button type="submit" disabled={creating}>
                <Icon name="shuffle" size={18} />
                {creating ? "Shortening..." : "Shorten"}
              </button>
            </form>
          </div>

          {error && <p className="page-error">{error}</p>}

          {created && (
            <div className="hero-result">
              <LinkRow link={created} onDelete={handleDelete} />
            </div>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="container">
          <div className="stat-grid">
            <StatCard icon="link" title="Total Links" value={summary ? summary.totalLinks : "-"} />
            <StatCard icon="cursor" title="Total Clicks" value={summary ? summary.totalClicks : "-"} />
            <StatCard icon="plus" title="Added This Month" value={loading ? "-" : addedThisMonth} />
            <StatCard icon="trend" title="Avg. Clicks" value={summary ? summary.averageClicks : "-"} />
          </div>

          <div className="panel-head">
            <h2>Recent links</h2>
            <Link to="/links" className="panel-link">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="empty">Loading...</div>
          ) : links.length === 0 ? (
            <div className="empty">No links yet. Paste a URL above to create your first one!</div>
          ) : (
            <div className="link-list">
              {links.slice(0, 6).map((link) => (
                <LinkRow key={link._id} link={link} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default Dashboard;