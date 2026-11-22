// Props: icon (an icon element), title (label), value (big number)
function StatCard({ icon, title, value }) {
  return (
    <div className="stat-card">
      <span className="stat-card-icon">{icon}</span>
      <div>
        <p className="stat-card-title">{title}</p>
        <p className="stat-card-value">{value}</p>
      </div>
    </div>
  );
}

export default StatCard;