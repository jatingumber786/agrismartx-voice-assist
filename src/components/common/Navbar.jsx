import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <img className="brand-logo" src="/logo.png" alt="AgriSmartX" />
          <div className="brand-copy">
            <span className="brand-title">AgriSmartX</span>
            <span className="brand-subtitle">Support AI</span>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink to="/">Support Desk</NavLink>
          <NavLink to="/knowledge">Knowledge Base</NavLink>
          <NavLink to="/voice">🎙 Voice Assistant</NavLink>
        </nav>

        <div className="nav-actions">
          <span className="pill">Public Support Surface</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
