// Props: icon (icon name from Icons.jsx), title (label), value (big number)
import { Icon } from "./Icons";

function StatCard({ icon, title, value }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-title">{title}</p>
      </div>
    </div>
  );
}

export default StatCard;