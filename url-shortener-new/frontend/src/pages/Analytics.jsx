import { useEffect, useState } from "react";
import { BACKEND_URL } from "../services/api";
import { getLinkStats, getClicksByDay } from "../services/analyticsService";
import ClickChart from "../components/ClickChart";

function Analytics() {
  const [days, setDays] = useState(7);
  const [chartData, setChartData] = useState([]);
  const [links, setLinks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // link table: loaded once
  useEffect(() => {
    let ignore = false;
    getLinkStats()
      .then((data) => {
        if (!ignore) setLinks([...data].sort((a, b) => b.clicks - a.clicks));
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

  const clicksInRange = chartData.reduce((sum, d) => sum + d.clicks, 0);

  return (
    <>
      <section className="hero hero-sm">
        <span className="blob blob-cream" />
        <div className="container">
          <h1 className="hero-title">
            Link <mark>Analytics</mark>
          </h1>
          <p className="hero-sub">See how your short links are performing.</p>
        </div>
      </section>

      <section className="panel">
        <div className="container">
          {error && <p className="page-error">{error}</p>}

          <div className="card">
            <div className="card-head">
              <h2 className="card-title">
                Clicks per day <span className="muted">({clicksInRange} total)</span>
              </h2>
              <select
                className="select"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                aria-label="Select time range"
              >
                <option value={7}>Last 7 days</option>
                <option value={14}>Last 14 days</option>
                <option value={30}>Last 30 days</option>
              </select>
            </div>
            <ClickChart data={chartData} />
          </div>

          <div className="card">
            <div className="card-head">
              <h2 className="card-title">All short links</h2>
              <span className="muted">{links.length} Result(s)</span>
            </div>

            {loading ? (
              <p className="muted">Loading...</p>
            ) : links.length === 0 ? (
              <p className="muted">No links found.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Short Link</th>
                      <th>Original URL</th>
                      <th>Total Clicks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {links.map((link) => (
                      <tr key={link._id}>
                        <td>
                          <a
                            href={`${BACKEND_URL}/${link.shortCode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {`${BACKEND_URL}/${link.shortCode}`.replace(/^https?:\/\//, "")}
                          </a>
                        </td>
                        <td className="cell-url" title={link.originalUrl}>
                          {link.originalUrl}
                        </td>
                        <td>
                          <strong>{link.clicks}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default Analytics;