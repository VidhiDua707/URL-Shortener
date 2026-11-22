import { useEffect, useState } from "react";
import { BACKEND_URL } from "../services/api";
import { getLinkStats, getClicksByDay } from "../services/analyticsService";
import ClickChart from "../components/ClickChart";
import "../styles/analytics.css";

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
    <div className="an-page">
      {error && <p className="page-error">{error}</p>}

      <section className="sl-card">
        <div className="sl-card-head">
          <h2 className="sl-card-title">
            Clicks per day{" "}
            <span className="sl-muted an-total">({clicksInRange} total)</span>
          </h2>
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
        <ClickChart data={chartData} />
      </section>

      <section className="sl-card">
        <div className="sl-card-head">
          <h2 className="sl-card-title">All short links</h2>
          <span className="sl-muted">{links.length} Result(s)</span>
        </div>

        {loading ? (
          <p className="sl-muted">Loading...</p>
        ) : links.length === 0 ? (
          <p className="sl-muted">No links found.</p>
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
                        {`${BACKEND_URL}/${link.shortCode}`}
                      </a>
                    </td>
                    <td className="cell-url" title={link.originalUrl}>
                      {link.originalUrl}
                    </td>
                    <td>{link.clicks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Analytics;