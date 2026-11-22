import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  DashboardIcon,
  LinkIcon,
  ListIcon,
  ChartIcon,
  LogoutIcon,
} from "./Icons";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { to: "/shorten", label: "Shorten URL", icon: LinkIcon },
  { to: "/links", label: "My Links", icon: ListIcon },
  { to: "/analytics", label: "Analytics", icon: ChartIcon },
];

function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo">
          <LinkIcon size={20} />
        </span>
        SnapLink
      </div>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: IconComponent }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <IconComponent size={19} />
            {label}
          </NavLink>
        ))}
      </nav>

      <button type="button" className="sidebar-logout" onClick={logout}>
        <LogoutIcon size={19} />
        Log Out
      </button>
    </aside>
  );
}

export default Sidebar;