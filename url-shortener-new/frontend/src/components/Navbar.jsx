import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Icon } from "./Icons";

const items = [
  { to: "/dashboard", label: "Home" },
  { to: "/links", label: "My Links" },
  { to: "/analytics", label: "Analytics" },
];

function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const name = user?.name || "User";

  // close the dropdown when clicking anywhere outside it
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/dashboard" className="brand">
          SnapLink<span>.</span>
        </Link>

        <nav className="nav-links">
          {items.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="user-menu" ref={menuRef}>
          <button
            type="button"
            className="user-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
          >
            <span className="avatar">{name.charAt(0).toUpperCase()}</span>
            <span className="user-name">{name}</span>
            <Icon name="chevron" size={16} />
          </button>

          {open && (
            <div className="dropdown">
              <button type="button" onClick={logout}>
                <Icon name="logout" size={16} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;