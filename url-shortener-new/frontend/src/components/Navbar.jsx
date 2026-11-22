import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// page title shown in the top bar
const titles = {
  "/dashboard": "Dashboard",
  "/shorten": "Shorten URL",
  "/links": "My Links",
  "/analytics": "Analytics",
};

function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const name = user?.name || "User";

  return (
    <header className="topbar">
      <h1 className="topbar-title">{titles[pathname] || "SnapLink"}</h1>

      <div className="topbar-user">
        <span className="topbar-avatar">{name.charAt(0).toUpperCase()}</span>
        <span className="topbar-name">{name}</span>
      </div>
    </header>
  );
}

export default Navbar;