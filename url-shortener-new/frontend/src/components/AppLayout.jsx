import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

// Shared frame for every logged-in page: top navbar + page + footer
function AppLayout() {
  return (
    <div className="site">
      <Navbar />
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">
          © {new Date().getFullYear()} SnapLink · Smart links. Powerful analytics.
        </div>
      </footer>
    </div>
  );
}

export default AppLayout;