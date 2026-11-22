// Bar chart made with plain CSS (no chart library needed)
// Props: data = [{ date: '2026-11-16', clicks: 3 }, ...]

// picks a neat step for the y-axis (1, 2, 5, 10, 20, 50 ...)
const niceStep = (max) => {
  const raw = Math.max(max, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const n = raw / power;
  const unit = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return Math.max(1, Math.ceil(unit * power));
};

const formatDay = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

function ClickChart({ data }) {
  const max = Math.max(0, ...data.map((d) => d.clicks));
  const total = data.reduce((sum, d) => sum + d.clicks, 0);

  if (data.length === 0 || total === 0) {
    return <p className="ck-empty">No clicks in this period yet.</p>;
  }

  const step = niceStep(max);
  const top = step * 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);

  // with many days, show only every 5th label so they do not overlap
  const showLabel = (index) => data.length <= 10 || index % 5 === 0;

  return (
    <div className="ck-chart">
      <div className="ck-plot">
        {ticks.map((t) => (
          <div
            className="ck-grid"
            key={t}
            style={{ bottom: `${(t / top) * 100}%` }}
          >
            <span className="ck-ylabel">{t}</span>
          </div>
        ))}

        <div className="ck-cols">
          {data.map((d) => (
            <div className="ck-col" key={d.date}>
              <div
                className="ck-bar"
                style={{ height: `${(d.clicks / top) * 100}%` }}
              >
                <span className="ck-tip">
                  <small>{formatDay(d.date)}</small>
                  Total clicks : {d.clicks}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ck-xlabels">
        {data.map((d, index) => (
          <span key={d.date}>{showLabel(index) ? d.date.slice(5) : ""}</span>
        ))}
      </div>
    </div>
  );
}

export default ClickChart;